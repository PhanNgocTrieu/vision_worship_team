"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import HoverPreview from "@/components/ui/HoverPreview";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { genreColorClass, GOLD_TONE } from "@/lib/ui/genreColor";
import { titleFor, urlFor } from "@/lib/data/song-display";
import type { Song } from "@/lib/data/songs";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type SortKey = "title" | "performedBy" | "key";
type SortDir = "asc" | "desc";
interface SortState {
    key: SortKey;
    dir: SortDir;
}

function SortableHeader({
    label,
    sortKey,
    sort,
    onSort,
}: {
    label: string;
    sortKey: SortKey;
    sort: SortState | null;
    onSort: (key: SortKey) => void;
}) {
    const isActive = sort?.key === sortKey;
    const ariaSort = isActive ? (sort!.dir === "asc" ? "ascending" : "descending") : "none";

    return (
        <th scope="col" aria-sort={ariaSort} className="sticky top-0 z-10 bg-panel2 px-4 py-3 font-medium">
            <button
                type="button"
                onClick={() => onSort(sortKey)}
                className="flex items-center gap-1 uppercase tracking-wide hover:text-txt"
            >
                {label}
                {isActive && <span aria-hidden="true">{sort!.dir === "asc" ? "▲" : "▼"}</span>}
            </button>
        </th>
    );
}

export default function SongsTable({ songs }: { songs: Song[] }) {
    const { t, lang } = useLanguage();
    const otherLang = lang === "en" ? "vi" : "en";
    const otherLangLabel = lang === "en" ? "VI" : "EN";
    const [sort, setSort] = useState<SortState | null>(null);

    function handleSort(key: SortKey) {
        setSort((prev) =>
            prev?.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
        );
    }

    const sortedSongs = useMemo(() => {
        if (!sort) return songs;
        const dir = sort.dir === "asc" ? 1 : -1;
        const valueFor = (song: Song) =>
            sort.key === "title" ? titleFor(song, lang) : sort.key === "performedBy" ? song.performedBy : song.key;

        return [...songs].sort((a, b) => valueFor(a).localeCompare(valueFor(b)) * dir);
    }, [songs, sort, lang]);

    return (
        <div className="max-h-[31rem] card overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                    <tr className="divide-x divide-line text-xs uppercase tracking-wide text-txt2">
                        <SortableHeader label={t("colTitle")} sortKey="title" sort={sort} onSort={handleSort} />
                        <SortableHeader
                            label={t("colPerformedBy")}
                            sortKey="performedBy"
                            sort={sort}
                            onSort={handleSort}
                        />
                        <SortableHeader label={t("colKey")} sortKey="key" sort={sort} onSort={handleSort} />
                        <th scope="col" className="sticky top-0 z-10 bg-panel2 px-4 py-3 font-medium">
                            {t("colGenres")}
                        </th>
                        <th scope="col" className="sticky top-0 z-10 bg-panel2 px-4 py-3 font-medium">
                            {t("listen")}
                        </th>
                        <th scope="col" className="sticky top-0 z-10 bg-panel2 px-4 py-3 font-medium">
                            {t("colSheet")}
                        </th>
                        <th scope="col" className="sticky top-0 z-10 bg-panel2 px-4 py-3 font-medium">
                            {t("colSlide")}
                        </th>
                        <th scope="col" className="sticky top-0 z-10 bg-panel2 px-4 py-3 font-medium">
                            {otherLangLabel} ref
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {sortedSongs.map((song) => {
                        const otherTitle = otherLang === "en" ? song.engTitle : song.viTitle;
                        const url = urlFor(song, lang);
                        const slideUrl = song.hasSlide
                            ? `${basePath}/slides/${song.slug}.pptx`
                            : song.files.find((file) => file.kind === "slide")?.url;

                        return (
                            <tr
                                key={song.slug}
                                className="divide-x divide-line border-b border-line last:border-0 hover:bg-panel2"
                            >
                                <td className="px-4 py-3 align-top">
                                    <Link href={`/songs/${song.slug}`} className="font-medium text-txt hover:text-txt2">
                                        {titleFor(song, lang)}
                                    </Link>
                                </td>
                                <td className="px-4 py-3 align-top text-txt2">
                                    {song.performedBy || <span className="text-mut">—</span>}
                                </td>
                                <td className="px-4 py-3 align-top">
                                    {song.key ? (
                                        <Badge label={song.key} tone={GOLD_TONE} />
                                    ) : (
                                        <span className="text-mut">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 align-top">
                                    <div className="flex flex-col items-start gap-1">
                                        {song.genres.map((genre) => (
                                            <Badge key={genre} label={genre} tone={genreColorClass(genre)} />
                                        ))}
                                    </div>
                                </td>
                                <td className="px-4 py-3 align-top">
                                    {url ? (
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium text-txt2 hover:text-txt"
                                        >
                                            YouTube
                                        </a>
                                    ) : (
                                        <span className="text-mut">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 align-top">
                                    {song.sheetUrl ? (
                                        <a
                                            href={song.sheetUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium text-txt2 hover:text-txt"
                                        >
                                            PDF
                                        </a>
                                    ) : (
                                        <span className="text-mut">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 align-top">
                                    {slideUrl ? (
                                        <a
                                            href={slideUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium text-txt2 hover:text-txt"
                                        >
                                            PPT
                                        </a>
                                    ) : (
                                        <span className="text-mut">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 align-top">
                                    {song.isBilingual && otherTitle ? (
                                        <HoverPreview
                                            trigger={
                                                <span className="inline-flex cursor-default items-center rounded-full border border-line2 px-2 py-0.5 text-xs font-medium text-txt2">
                                                    {otherLangLabel}
                                                </span>
                                            }
                                        >
                                            <p className="font-medium text-txt">{otherTitle}</p>
                                        </HoverPreview>
                                    ) : (
                                        <span className="text-mut">—</span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
