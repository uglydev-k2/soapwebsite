import { prisma } from "@/lib/prisma";
import { isDatabaseConfigured } from "@/lib/env";
import { BRAND_EMAIL, STORE_OWNER_EMAIL } from "@/lib/brand";
import {
  sendAdminNewOrderAlert,
  sendAdminLowStockAlert,
  sendAdminOrderStatusAlert,
} from "@/lib/resend";
import { sendPushToAllAdmins, type PushPayload } from "@/lib/push-notifications";

import type { OrderConfirmationEmailPayload } from "@/lib/email-templates";

export type NewOrderNotificationInput = OrderConfirmationEmailPayload & {
  orderId?: string;
  customerName: string;
  phone?: string;
  paymentProvider?: string;
};

function normalizeEmail(value: string | null | undefined): string | null {
  const trimmed = value?.trim().toLowerCase();
  if (!trimmed) return null;
  const angled = trimmed.match(/<([^>]+)>/);
  const email = (angled?.[1] ?? trimmed).trim();
  return email.includes("@") ? email : null;
}

async function getNotificationSettings() {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.storeSettings.findUnique({ where: { id: "default" } });
  } catch {
    return null;
  }
}

/**
 * Recipients for store-owner alerts (new orders, low stock).
 * Always includes at least one address via brand/contact fallbacks.
 */
async function getAdminRecipientEmails(storeEmail: string): Promise<string[]> {
  const emails = new Set<string>();

  const add = (value: string | null | undefined) => {
    const email = normalizeEmail(value);
    if (email) emails.add(email);
  };

  add(storeEmail);
  add(STORE_OWNER_EMAIL);
  add(process.env.ORDER_NOTIFY_EMAIL);
  add(process.env.STORE_CONTACT_EMAIL);
  add(process.env.RESEND_FROM_EMAIL);

  if (isDatabaseConfigured()) {
    try {
      const admins = await prisma.adminUser.findMany({
        where: { active: true },
        select: { email: true },
      });
      for (const admin of admins) {
        add(admin.email);
      }
    } catch {
      /* ignore */
    }
  }

  // Never leave the inbox empty — fall back to the brand contact address.
  if (emails.size === 0) {
    add(BRAND_EMAIL);
  }

  return Array.from(emails);
}

export async function notifyAdminsOfNewOrder(
  input: NewOrderNotificationInput
): Promise<void> {
  const settings = await getNotificationSettings();
  const orderUrl = input.orderId
    ? `/admin/orders/${input.orderId}`
    : "/admin/orders?status=PENDING";

  const pushPayload: PushPayload = {
    title: "New order received",
    body: `${input.orderNumber} · $${input.total.toFixed(2)} from ${input.customerName}`,
    url: orderUrl,
    tag: `order-${input.orderNumber}`,
  };

  await sendPushToAllAdmins(pushPayload);

  if (settings?.notifyNewOrder === false) {
    console.info(
      "[msvee:new-order-alert] Skipped — notifyNewOrder is disabled in store settings"
    );
    return;
  }

  const recipients = await getAdminRecipientEmails(settings?.email ?? "");
  if (recipients.length === 0) {
    console.error(
      "[msvee:new-order-alert] No recipients configured for order",
      input.orderNumber
    );
    return;
  }

  console.info(
    "[msvee:new-order-alert] Emailing",
    input.orderNumber,
    "to",
    recipients.join(", ")
  );

  const result = await sendAdminNewOrderAlert({
    recipients,
    orderNumber: input.orderNumber,
    firstName: input.firstName,
    email: input.email,
    items: input.items,
    subtotal: input.subtotal,
    shipping: input.shipping,
    tax: input.tax,
    total: input.total,
    shippingAddress: input.shippingAddress,
    recipientName: input.recipientName,
    customerName: input.customerName,
    phone: input.phone,
    paymentProvider: input.paymentProvider,
    orderUrl: `${process.env.NEXTAUTH_URL ?? ""}${orderUrl}`,
  });

  if (!result.ok) {
    console.error(
      "[msvee:new-order-alert] Failed to email admins for",
      input.orderNumber,
      result.error
    );
  }
}

export async function notifyAdminsOfLowStock(
  products: { name: string; stock: number; slug: string }[]
): Promise<void> {
  if (products.length === 0) return;

  const settings = await getNotificationSettings();
  if (settings?.notifyLowStock === false) return;

  const pushPayload: PushPayload = {
    title: "Low stock alert",
    body: `${products.length} product${products.length > 1 ? "s" : ""} need restocking`,
    url: "/admin/inventory",
    tag: "low-stock",
  };

  await sendPushToAllAdmins(pushPayload);

  const recipients = await getAdminRecipientEmails(settings?.email ?? "");
  if (recipients.length === 0) return;

  const result = await sendAdminLowStockAlert({ recipients, products });
  if (!result.ok) {
    console.error("[msvee:low-stock-alert] Failed to email admins:", result.error);
  }
}

export async function notifyAdminsOfOrderStatus(input: {
  orderId?: string;
  orderNumber: string;
  status: "SHIPPED" | "DELIVERED";
  customerName?: string;
  customerEmail?: string;
  trackingNumber?: string;
}): Promise<void> {
  const settings = await getNotificationSettings();
  if (settings?.notifyOrderShipped === false) {
    console.info(
      "[msvee:order-status-alert] Skipped — notifyOrderShipped is disabled in store settings"
    );
    return;
  }

  const recipients = await getAdminRecipientEmails(settings?.email ?? "");
  if (recipients.length === 0) {
    console.error(
      "[msvee:order-status-alert] No recipients configured for",
      input.orderNumber
    );
    return;
  }

  const orderPath = input.orderId
    ? `/admin/orders/${input.orderId}`
    : "/admin/orders";
  const siteUrl = process.env.NEXTAUTH_URL?.replace(/\/$/, "") ?? "";

  console.info(
    "[msvee:order-status-alert] Emailing",
    input.orderNumber,
    input.status,
    "to",
    recipients.join(", ")
  );

  const result = await sendAdminOrderStatusAlert({
    recipients,
    orderNumber: input.orderNumber,
    status: input.status,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    trackingNumber: input.trackingNumber,
    orderUrl: `${siteUrl}${orderPath}`,
  });

  if (!result.ok) {
    console.error(
      "[msvee:order-status-alert] Failed to email admins for",
      input.orderNumber,
      result.error
    );
  }
}
