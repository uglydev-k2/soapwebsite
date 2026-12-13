import Link from "next/link";
import { HOLIDAY_COPY, HOLIDAY_GIFT_SECTIONS, isHolidayThemeActive } from "@/lib/holiday";

export function HolidayGifting() {
  if (!isHolidayThemeActive()) return null;

  return (
    <section className="bg-cream py-16 sm:py-20 lg:py-24" id="holiday-gifts">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="label-caps text-terra">{HOLIDAY_COPY.collectionEyebrow}</p>
        <h2 className="mt-3 max-w-xl font-serif text-4xl text-green sm:text-5xl">
          {HOLIDAY_COPY.collectionTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text">
          {HOLIDAY_COPY.collectionBody}
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOLIDAY_GIFT_SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group flex min-h-[12rem] flex-col justify-between border border-gold/40 bg-white p-6 transition-colors duration-300 hover:border-terra hover:bg-cream-2"
            >
              <div>
                <h3 className="font-serif text-2xl text-green">{section.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-text/80">
                  {section.description}
                </p>
              </div>
              <span className="label-caps mt-6 text-terra transition-colors group-hover:text-green">
                {section.cta} →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
