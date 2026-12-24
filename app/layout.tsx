import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import "../public/ui.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { LanguageProvider } from "@/components/providers/LanguageProvider";

const uiFont = Be_Vietnam_Pro({
    subsets: ["vietnamese", "latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-ui",
});

/** Sets the saved theme before first paint. Same key as the slide maker. */
const themeScript = `try{if(localStorage.getItem("lyricSlides.theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export const metadata: Metadata = {
    title: { default: "V-Worship", template: "%s — V-Worship" },
    description: "Bài hát, slide và tài liệu của Vision Worship Team.",
    authors: [{ name: "Vision Worship Team" }],
    // Internal team site: keep it out of search results.
    robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="vi" data-theme="light" className={uiFont.variable} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="min-h-screen flex flex-col">
                <LanguageProvider>
                    <Header />
                    <main className="flex-1">{children}</main>
                    <Footer />
                </LanguageProvider>
            </body>
        </html>
    );
}
