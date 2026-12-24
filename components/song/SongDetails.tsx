"use client";

import Link from "next/link";
import FileList from "@/components/library/FileList";
import Badge from "@/components/ui/Badge";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { genreColorClass } from "@/lib/ui/genreColor";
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
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <Link href="/songs" className="text-sm text-navy-400 hover:text-navy-800">
        ← {t("back")}
      </Link>

      <div className="mt-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-navy-900">{titleFor(song, lang)}</h1>
          {song.isBilingual && otherTitle && (
            <p className="mt-1 text-sm text-navy-400">
              {otherLangLabel}: {otherTitle}
            </p>
          )}
        </div>
        {song.key && <Badge label={song.key} tone="bg-gold-100 text-gold-700" />}
      </div>

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex gap-2">
          <dt className="w-32 shrink-0 text-navy-400">{t("detailAuthor")}</dt>
          <dd className="text-navy-900">{song.author || "—"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-32 shrink-0 text-navy-400">{t("detailPerformedBy")}</dt>
          <dd className="text-navy-900">{song.performedBy || "—"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-32 shrink-0 text-navy-400">{t("detailKey")}</dt>
          <dd className="text-navy-900">{song.key || "—"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-32 shrink-0 text-navy-400">{t("detailGenres")}</dt>
          <dd className="flex flex-wrap gap-1.5">
            {song.genres.length === 0 && "—"}
            {song.genres.map((genre) => (
              <Badge key={genre} label={genre} tone={genreColorClass(genre)} />
            ))}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={slideMakerUrl(song.slug)}
          className="rounded-lg bg-navy-800 px-4 py-2 text-sm font-medium text-white hover:bg-navy-700 hover:text-white"
        >
          {t("makeSlides")}
        </a>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-navy-200 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-100"
          >
            {t("listen")} (YouTube)
          </a>
        )}
        {song.sheetUrl && (
          <a
            href={song.sheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-navy-200 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-100"
          >
            {t("viewSheet")}
          </a>
        )}
        {song.hasSlide && (
          <a
            href={`${basePath}/slides/${song.slug}.pptx`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-navy-200 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-100"
          >
            {t("viewSlide")}
          </a>
        )}
      </div>

      {song.files.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg text-navy-900">{t("relatedFiles")}</h2>
          <p className="mb-3 mt-1 text-sm text-navy-400">{t("relatedFilesHint")}</p>
          <div className="overflow-hidden rounded-xl border border-cream-300 bg-white">
            <FileList files={song.files} />
          </div>
        </section>
      )}
    </div>
  );
}
