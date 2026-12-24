import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { getRepoFiles, type RepoFile } from "@/lib/data/library";
import { filesForSong } from "@/lib/data/match-files";

// Deliberately lenient: incomplete data (e.g. bulk-imported from a
// spreadsheet that's still being filled in) is valid — missing/blank
// fields just mean that info isn't shown yet, not an import failure.
// Only `slug` has a real format constraint, since it drives routing and
// the public/slides/{slug}.pptx filename convention.
const songFileSchema = z.object({
    slug: z.string().regex(/^\d{5}$/, 'slug must be a 5-digit number, e.g. "00042"'),
    "eng-title": z.string().optional(),
    "vi-title": z.string().optional(),
    is_bilingual: z.boolean(),
    author: z.string(),
    genre: z.array(z.string()).max(3),
    PIC: z.string(),
    "en-url": z.string().optional(),
    "vi-url": z.string().optional(),
    "sheet-url": z.string().optional(),
    "key chord": z.string(),
});

const songsFileSchema = z.array(songFileSchema);

export interface Song {
    slug: string;
    engTitle?: string;
    viTitle?: string;
    isBilingual: boolean;
    author: string;
    genres: string[];
    performedBy: string;
    engUrl?: string;
    viUrl?: string;
    sheetUrl?: string;
    key: string;
    /** Whether `public/slides/{slug}.pptx` exists — set by the loader, not authored. */
    hasSlide: boolean;
    /** Files elsewhere in this repo (slides, audio, translations) whose name matches the song title. */
    files: RepoFile[];
}

/** Trims, and treats a lone dash (how the spreadsheet marks "nothing here") as blank. */
function clean(value: string | undefined): string | undefined {
    const text = value?.trim();
    return !text || /^[-–—]$/.test(text) ? undefined : text;
}

type RawSong = z.infer<typeof songFileSchema>;

/**
 * Shapes an already-validated raw record into the internal `Song` type.
 * Pure (no `fs`) — exported so tests can exercise this logic with synthetic
 * fixtures instead of depending on whatever's actually in `/data` (which,
 * once `pnpm import:excel` runs in CI, is external content we don't control).
 */
export function normalizeSong(raw: RawSong, hasSlide: boolean): Song {
    const engTitle = clean(raw["eng-title"]);
    const viTitle = clean(raw["vi-title"]);

    return {
        slug: raw.slug,
        engTitle,
        viTitle,
        // Derived from the actual titles, not the authored `is_bilingual` flag —
        // a blank "" title (even with is_bilingual: true in the JSON) doesn't count.
        isBilingual: Boolean(engTitle) && Boolean(viTitle),
        author: clean(raw.author) ?? "",
        genres: raw.genre,
        performedBy: clean(raw["PIC"]) ?? "",
        engUrl: clean(raw["en-url"]),
        viUrl: clean(raw["vi-url"]),
        sheetUrl: clean(raw["sheet-url"]),
        key: clean(raw["key chord"]) ?? "",
        hasSlide,
        files: [],
    };
}

const DATA_DIR = path.join(process.cwd(), "data");
const SLIDES_DIR = path.join(process.cwd(), "public", "slides");
const EXCLUDED_FILES = new Set(["data-format.json"]);

let cache: Song[] | null = null;

function loadAllSongs(): Song[] {
    if (cache) return cache;

    const files = fs
        .readdirSync(DATA_DIR)
        .filter((file) => file.endsWith(".json") && !EXCLUDED_FILES.has(file))
        .sort();

    const songs: Song[] = [];
    const seenSlugs = new Map<string, string>();

    for (const file of files) {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf-8"));
        const parsed = songsFileSchema.parse(raw);

        for (const song of parsed) {
            const existingFile = seenSlugs.get(song.slug);
            if (existingFile) {
                throw new Error(`Duplicate song slug "${song.slug}" in ${file} (already used in ${existingFile})`);
            }
            seenSlugs.set(song.slug, file);

            const hasSlide = fs.existsSync(path.join(SLIDES_DIR, `${song.slug}.pptx`));
            const normalized = normalizeSong(song, hasSlide);
            normalized.files = filesForSong([normalized.engTitle, normalized.viTitle], getRepoFiles());
            songs.push(normalized);
        }
    }

    cache = songs;
    return songs;
}

export function getAllSongs(): Song[] {
    return loadAllSongs();
}

export function getSongBySlug(slug: string): Song | undefined {
    return loadAllSongs().find((song) => song.slug === slug);
}
