"use client";

import { useMemo, useState } from "react";
import Select from "@/components/ui/Select";
import SongsTable from "@/components/song/SongsTable";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { uniqueSorted } from "@/lib/utils/unique-sorted";
import type { Song } from "@/lib/data/songs";

const ALL = "all";

export default function SongsExplorer({ songs }: { songs: Song[] }) {
    const { t, lang } = useLanguage();
    const [query, setQuery] = useState("");
    const [genre, setGenre] = useState(ALL);
    const [author, setAuthor] = useState(ALL);
    const [performer, setPerformer] = useState(ALL);

    // Only songs that actually have a title in the active language — keeps
    // the list from mixing in the other language's songs.
    const langSongs = useMemo(
        () => songs.filter((song) => (lang === "en" ? Boolean(song.engTitle) : Boolean(song.viTitle))),
        [songs, lang],
    );

    const genres = useMemo(() => uniqueSorted(langSongs.flatMap((s) => s.genres)), [langSongs]);
    const authors = useMemo(() => uniqueSorted(langSongs.map((s) => s.author)), [langSongs]);
    const performers = useMemo(() => uniqueSorted(langSongs.map((s) => s.performedBy)), [langSongs]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return langSongs.filter((song) => {
            if (genre !== ALL && !song.genres.includes(genre)) return false;
            if (author !== ALL && song.author !== author) return false;
            if (performer !== ALL && song.performedBy !== performer) return false;
            if (q) {
                const haystack =
                    `${song.engTitle ?? ""} ${song.viTitle ?? ""} ${song.author} ${song.performedBy}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [langSongs, query, genre, author, performer]);

    const hasActiveFilters = query !== "" || genre !== ALL || author !== ALL || performer !== ALL;

    function clearFilters() {
        setQuery("");
        setGenre(ALL);
        setAuthor(ALL);
        setPerformer(ALL);
    }

    return (
        <div>
            <div className="mb-6 card p-4 sm:p-5">
                <div className="relative">
                    <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mut"
                    >
                        <circle cx="9" cy="9" r="6" strokeWidth="1.5" />
                        <path d="M17 17l-3.5-3.5" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t("searchPlaceholder")}
                        aria-label={t("searchPlaceholder")}
                        className="field !pl-10"
                    />
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
                    <span className="shrink-0 pt-2.5 text-xs font-medium uppercase tracking-wide text-mut">
                        {t("filterBy")}
                    </span>
                    <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
                        <Select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label={t("colGenres")}>
                            <option value={ALL}>{t("allGenres")}</option>
                            {genres.map((g) => (
                                <option key={g} value={g}>
                                    {g}
                                </option>
                            ))}
                        </Select>
                        <Select value={author} onChange={(e) => setAuthor(e.target.value)} aria-label={t("colAuthor")}>
                            <option value={ALL}>{t("allAuthors")}</option>
                            {authors.map((a) => (
                                <option key={a} value={a}>
                                    {a}
                                </option>
                            ))}
                        </Select>
                        <Select
                            value={performer}
                            onChange={(e) => setPerformer(e.target.value)}
                            aria-label={t("colPerformedBy")}
                        >
                            <option value={ALL}>{t("allPerformers")}</option>
                            {performers.map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </Select>
                    </div>
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-3 text-xs font-medium text-mut underline-offset-2 hover:text-txt hover:underline"
                    >
                        {t("clearFilters")}
                    </button>
                )}
            </div>

            <p className="mb-3 text-sm text-mut">
                {filtered.length} {t("songsFound")}
            </p>

            {filtered.length === 0 ? (
                <p className="text-center text-mut">{t("noMatches")}</p>
            ) : (
                <SongsTable songs={filtered} />
            )}
        </div>
    );
}
