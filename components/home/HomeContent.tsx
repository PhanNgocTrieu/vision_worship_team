"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { slideMakerUrl } from "@/lib/ui/slide-maker-url";

const cardClass = "card group flex flex-col p-6 text-txt hover:!border-acc";

function CardBody({ title, text, note }: { title: string; text: string; note?: ReactNode }) {
    return (
        <>
            <h2 className="text-txt">{title}</h2>
            <p className="mt-2 flex-1 text-sm text-txt2">{text}</p>
            {note && <p className="mt-5 text-sm font-medium text-acc-txt">{note}</p>}
        </>
    );
}

export default function HomeContent({ songCount, fileCount }: { songCount: number; fileCount: number }) {
    const { t } = useLanguage();

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <section className="rounded-xl bg-[#161e38] px-6 py-14 text-center">
                <h1 className="!text-4xl font-semibold tracking-tight !text-[#f0d96e]">V-Worship</h1>
                <p className="mx-auto mt-3 max-w-xl text-[#dce2f0]">{t("heroTag")}</p>
            </section>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
                <Link href="/songs" className={cardClass}>
                    <CardBody title={t("navSongs")} text={t("songsIntro")} note={`${songCount} ${t("songsUnit")}`} />
                </Link>
                <a href={slideMakerUrl()} className={cardClass}>
                    <CardBody title={t("navSlideMaker")} text={t("slideMakerIntro")} note={t("slideMakerNote")} />
                </a>
                <Link href="/library" className={cardClass}>
                    <CardBody
                        title={t("navLibrary")}
                        text={t("libraryCard")}
                        note={fileCount > 0 ? `${fileCount} ${t("filesUnit")}` : t("comingSoon")}
                    />
                </Link>
            </div>
        </div>
    );
}
