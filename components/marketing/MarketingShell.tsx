"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Navbar from "@/components/marketing/Navbar";
import Footer from "@/components/marketing/Footer";
import { PromoBanner } from "@/components/marketing/PromoBanner";
import { HolidayAtmosphere } from "@/components/marketing/HolidayAtmosphere";
import { MaintenanceOverlay, useMaintenanceDismissed } from "@/components/marketing/MaintenanceOverlay";
import { SplashScreen } from "@/components/motion/SplashScreen";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { pageTransition } from "@/lib/motion";
import { isHolidayThemeActive } from "@/lib/holiday";
import type { NavbarAuthUser } from "@/lib/navbar-auth";
import { shouldHideMobileShopCta } from "@/lib/mobile-chrome";

export function MarketingShell({
  children,
  initialUser,
  maintenance = false,
  maintenanceMessage,
}: {
  children: React.ReactNode;
  initialUser?: NavbarAuthUser | null;
  maintenance?: boolean;
  maintenanceMessage?: string;
}) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const hideMobileCta = shouldHideMobileShopCta(pathname);
  const { scrollY } = useScroll();
  const mobileCtaY = useTransform(scrollY, [0, 120], [reduced ? 0 : 80, 0]);
  const mobileCtaOpacity = useTransform(scrollY, [0, 80], [0, 1]);
  const { dismissed, dismiss, ready } = useMaintenanceDismissed();
  const showMaintenance = maintenance && ready && !dismissed;
  const showStorefrontChrome = !maintenance || dismissed;
  const holiday = isHolidayThemeActive();

  useEffect(() => {
    document.body.classList.toggle("mobile-cta-hidden", hideMobileCta);
    return () => document.body.classList.remove("mobile-cta-hidden");
  }, [hideMobileCta]);

  return (
    <div className={holiday ? "theme-holiday contents" : "contents"}>
      {showStorefrontChrome && <SplashScreen />}
      <HolidayAtmosphere />
      <ScrollProgress />
      {showStorefrontChrome && <PromoBanner />}
      <Navbar initialUser={initialUser} />
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          className="marketing-main-pad relative z-[1]"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={pageTransition(!!reduced)}
        >
          {children}
        </motion.main>
      </AnimatePresence>
      {showStorefrontChrome && !hideMobileCta && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[55] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
          style={{ y: mobileCtaY, opacity: reduced ? 1 : mobileCtaOpacity }}
        >
          <Link
            href="/collections"
            className="pointer-events-auto cta-shimmer inline-flex min-h-[3rem] w-full items-center justify-center bg-terra px-8 py-3.5 text-sm label-caps text-white shadow-lg transition-colors duration-250 hover:bg-terra-2"
            style={{ borderRadius: 0 }}
          >
            Shop Now
          </Link>
        </motion.div>
      )}
      <Footer />
      {showMaintenance && maintenanceMessage ? (
        <MaintenanceOverlay message={maintenanceMessage} onClose={dismiss} />
      ) : null}
    </div>
  );
}
