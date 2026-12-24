"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { slideMakerUrl } from "@/lib/ui/slide-maker-url";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// The slide maker repeats this header in plain HTML (public/slide-maker/index.html) — change both together.
export default function Header() {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();

  const navClass = (active: boolean) =>
    `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active ? "bg-navy-100 text-navy-900" : "text-navy-500 hover:bg-cream-100 hover:text-navy-900"
    }`;
  const internalLink = (href: string, label: string) => {
    const active = pathname.startsWith(href);
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={navClass(active)}>
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gold-200 bg-cream-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-navy-900 hover:text-navy-700">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, logo.png is a fixed local asset */}
          <img src={`${basePath}/logo.png`} alt="" className="h-9 w-9 rounded-full object-cover" />
          V-Worship
        </Link>

        <nav aria-label={t("navLabel")} className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
          {internalLink("/songs", t("navSongs"))}
          <a href={slideMakerUrl()} className={navClass(false)}>
            {t("navSlideMaker")}
          </a>
          {internalLink("/library", t("navLibrary"))}
        </nav>

        <div className="ml-auto flex items-center rounded-full border border-navy-100 bg-white p-0.5 text-xs font-medium">
          {(["vi", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
                lang === code ? "bg-navy-800 text-gold-300" : "text-navy-400 hover:text-navy-700"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
