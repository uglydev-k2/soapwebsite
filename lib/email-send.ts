import { Resend } from "resend";
import { BRAND_DISPLAY_NAME, BRAND_EMAIL, STORE_OWNER_EMAIL } from "@/lib/brand";

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

const BRAND_FROM = `${BRAND_DISPLAY_NAME} <${BRAND_EMAIL}>`;
const RESEND_TEST_FROM = "onboarding@resend.dev";

export function getFromEmail(): string {
  const configured = process.env.RESEND_FROM_EMAIL?.trim();
  if (configured?.includes("<")) return configured;
  const address = configured || BRAND_EMAIL;
  return `${BRAND_DISPLAY_NAME} <${address}>`;
}

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function isFromAddressRejected(error: string): boolean {
  return /not verified|verify a domain|verify your domain|testing emails|invalid `from`|invalid from/i.test(
    error
  );
}

async function trySend(
  resend: Resend,
  from: string,
  params: {
    to: string;
    subject: string;
    html: string;
    replyTo?: string;
  }
): Promise<SendEmailResult> {
  const replyTo = params.replyTo?.includes("@") ? params.replyTo : undefined;
  const { data, error } = await resend.emails.send({
    from,
    to: params.to,
    subject: params.subject,
    html: params.html,
    replyTo,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, id: data?.id ?? "" };
}

async function deliverOne(
  resend: Resend,
  params: {
    to: string;
    subject: string;
    html: string;
    replyTo?: string;
  }
): Promise<SendEmailResult> {
  const from = getFromEmail();
  const primary = await trySend(resend, from, params);
  if (primary.ok) return primary;

  if (isFromAddressRejected(primary.error) && !from.includes(BRAND_EMAIL)) {
    console.error(
      `[msvee:email] From address rejected for ${params.to} (${primary.error}). Retrying as ${BRAND_EMAIL}`
    );
    const branded = await trySend(resend, BRAND_FROM, params);
    if (branded.ok) return branded;
    if (
      params.to.toLowerCase() === STORE_OWNER_EMAIL &&
      isFromAddressRejected(branded.error)
    ) {
      console.error(
        `[msvee:email] Branded from rejected for ${STORE_OWNER_EMAIL}. Retrying via Resend test sender`
      );
      return trySend(resend, RESEND_TEST_FROM, params);
    }
    return branded;
  }

  if (
    params.to.toLowerCase() === STORE_OWNER_EMAIL &&
    isFromAddressRejected(primary.error)
  ) {
    console.error(
      `[msvee:email] Retrying ${STORE_OWNER_EMAIL} via Resend test sender (${primary.error})`
    );
    return trySend(resend, RESEND_TEST_FROM, params);
  }

  return primary;
}

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<SendEmailResult> {
  const resend = getResendClient();
  if (!resend) {
    const error = "RESEND_API_KEY is not configured";
    console.error(`[msvee:email] ${error}`);
    return { ok: false, error };
  }

  const recipients = Array.from(
    new Set(
      (Array.isArray(params.to) ? params.to : [params.to])
        .map((email) => email.trim())
        .filter((email) => email.includes("@"))
    )
  );

  if (recipients.length === 0) {
    return { ok: false, error: "No recipients" };
  }

  const failures: string[] = [];
  let firstId = "";

  for (const to of recipients) {
    const result = await deliverOne(resend, {
      to,
      subject: params.subject,
      html: params.html,
      replyTo: params.replyTo,
    });
    if (result.ok) {
      if (!firstId) firstId = result.id;
    } else {
      failures.push(`${to}: ${result.error}`);
    }
  }

  if (!firstId) {
    const error = failures.join("; ");
    console.error("[msvee:email] Send failed:", error);
    return { ok: false, error };
  }

  if (failures.length > 0) {
    console.error("[msvee:email] Partial send failure:", failures.join("; "));
  }

  return { ok: true, id: firstId };
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}
