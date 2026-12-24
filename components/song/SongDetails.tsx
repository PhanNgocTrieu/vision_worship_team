"use client";

import Link from "next/link";
import FileList from "@/components/library/FileList";
import Badge from "@/components/ui/Badge";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { genreColorClass, GOLD_TONE } from "@/lib/ui/genreColor";
import { slideMakerUrl } from "@/lib/ui/slide-maker-url";
import { titleFor, urlFor } from "@/lib/data/song-display";
import type { Song } from "@/lib/data/songs";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function SongDetails({ song }: { song: Song }) {
    const { t, lang } = useLanguage();
    const otherLang = lang === "en" ? "vi" : "en";
    const otherLangLabel = lang === "en" ? "VI" : "EN";
    const otherTitle = otherLang === "en" ? song.engTitle : song.viTitle;
    const url = urlFor(song, lang);

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <Link href="/songs" className="text-sm text-mut hover:text-txt">
                ← {t("back")}
            </Link>

            <div className="mt-6 flex items-start justify-between gap-4">
                <div>
                    <h1 className="pagetitle">{titleFor(song, lang)}</h1>
                    {song.isBilingual && otherTitle && (
                        <p className="mt-1 text-sm text-mut">
                            {otherLangLabel}: {otherTitle}
                        </p>
                    )}
                </div>
                {song.key && <Badge label={song.key} tone={GOLD_TONE} />}
            </div>

            <dl className="card mt-6 space-y-3 p-5 text-sm">
                <div className="flex gap-2">
                    <dt className="w-32 shrink-0 text-mut">{t("detailAuthor")}</dt>
                    <dd className="text-txt">{song.author || "—"}</dd>
                </div>
                <div className="flex gap-2">
                    <dt className="w-32 shrink-0 text-mut">{t("detailPerformedBy")}</dt>
                    <dd className="text-txt">{song.performedBy || "—"}</dd>
                </div>
                <div className="flex gap-2">
                    <dt className="w-32 shrink-0 text-mut">{t("detailKey")}</dt>
                    <dd className="text-txt">{song.key || "—"}</dd>
                </div>
                <div className="flex gap-2">
                    <dt className="w-32 shrink-0 text-mut">{t("detailGenres")}</dt>
                    <dd className="flex flex-wrap gap-1.5">
                        {song.genres.length === 0 && "—"}
                        {song.genres.map((genre) => (
                            <Badge key={genre} label={genre} tone={genreColorClass(genre)} />
                        ))}
                    </dd>
                </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-2">
                <a href={slideMakerUrl(song.slug)} className="btn pri">
                    {t("makeSlides")}
                </a>
                {url && (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="btn">
                        {t("listen")} (YouTube)
                    </a>
                )}
                {song.sheetUrl && (
                    <a href={song.sheetUrl} target="_blank" rel="noopener noreferrer" className="btn">
                        {t("viewSheet")}
                    </a>
                )}
                {song.hasSlide && (
                    <a
                        href={`${basePath}/slides/${song.slug}.pptx`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                    >
                        {t("viewSlide")}
                    </a>
                )}
            </div>

            {song.files.length > 0 && (
                <section className="mt-10">
                    <h2 className="text-lg text-txt">{t("relatedFiles")}</h2>
                    <p className="mb-3 mt-1 text-sm text-mut">{t("relatedFilesHint")}</p>
                    <div className="card overflow-hidden">
                        <FileList files={song.files} />
                    </div>
                </section>
            )}
        </div>
    );
}
