"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { slideMakerUrl } from "@/lib/ui/slide-maker-url";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// The slide maker repeats this header in plain HTML (public/slide-maker/index.html); both are styled by public/ui.css.
export default function Header() {
    const { lang, setLang, t } = useLanguage();
    const pathname = usePathname();

    const internalLink = (href: string, label: string) => (
        <Link href={href} aria-current={pathname.startsWith(href) ? "page" : undefined}>
            {label}
        </Link>
    );

    return (
        <header className="sitehead">
            <Link href="/" className="brand">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, logo.png is a fixed local asset */}
                <img src={`${basePath}/logo.png`} alt="" />
                V-Worship
            </Link>

            <nav aria-label={t("navLabel")} className="sitenav">
                {internalLink("/songs", t("navSongs"))}
                <a href={slideMakerUrl()}>{t("navSlideMaker")}</a>
                {internalLink("/library", t("navLibrary"))}
            </nav>

            <div className="sitetools">
                <div className="seg sm" role="group" aria-label={t("langTip")} title={t("langTip")}>
                    {(["vi", "en"] as const).map((code) => (
                        <button
                            key={code}
                            type="button"
                            onClick={() => setLang(code)}
                            aria-pressed={lang === code}
                            className={lang === code ? "on" : undefined}
                        >
                            {code.toUpperCase()}
                        </button>
                    ))}
                </div>
                <ThemeToggle />
            </div>
        </header>
    );
}
