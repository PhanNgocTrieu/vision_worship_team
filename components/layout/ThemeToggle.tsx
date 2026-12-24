"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

/** Shared with the slide maker (js/i18n.js) and the inline script in app/layout.tsx. */
const STORAGE_KEY = "lyricSlides.theme";

export default function ThemeToggle() {
    const { t } = useLanguage();
    const [dark, setDark] = useState(false);

    useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

    function toggle() {
        const next = dark ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        setDark(!dark);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // localStorage unavailable: the choice lasts for this page only
        }
    }

    const label = t(dark ? "toLight" : "toDark");
    return (
        <button type="button" className="btn icon" onClick={toggle} title={label} aria-label={label}>
            <svg
                className="i-moon"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7z" />
            </svg>
            <svg
                className="i-sun"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
            >
                <circle cx="10" cy="10" r="3.5" />
                <path d="M10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1" />
            </svg>
        </button>
    );
}
