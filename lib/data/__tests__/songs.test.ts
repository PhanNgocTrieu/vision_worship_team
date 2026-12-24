import { describe, expect, it } from "vitest";
import { getAllSongs, getSongBySlug, normalizeSong, type Song } from "@/lib/data/songs";
import { titleFor, urlFor } from "@/lib/data/song-display";

// These tests check general invariants against whatever real data is in
// `/data` right now. They must NOT assume specific songs/slugs exist —
// `pnpm import:excel` can replace all of it with external, user-authored
// content (e.g. automatically in CI), so anything content-specific belongs
// in the synthetic-fixture tests below instead.
describe("songs data (real /data content)", () => {
    it("loads songs from every shard file except data-format.json", () => {
        const songs = getAllSongs();
        expect(songs.length).toBeGreaterThan(0);
        for (const song of songs) {
            // Only slug and genre count have real invariants — everything else
            // (titles, urls, sheet, author, key, PIC) is allowed to be blank for
            // a song whose data entry isn't finished yet.
            expect(song.slug).toMatch(/^\d{5}$/);
            expect(song.genres.length).toBeLessThanOrEqual(3);
        }
    });

    it("has unique slugs across all shard files", () => {
        const slugs = getAllSongs().map((s) => s.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
    });

    it("finds a song by slug", () => {
        const [first] = getAllSongs();
        expect(getSongBySlug(first.slug)).toEqual(first);
    });

    it("returns undefined for an unknown slug", () => {
        expect(getSongBySlug("does-not-exist-xyz")).toBeUndefined();
    });
});

const baseFixture = {
    slug: "00001",
    author: "Fixture Author",
    genres: ["Praising"],
    performedBy: "Fixture Performer",
    sheetUrl: "https://example.com/sheet.pdf",
    key: "C",
    hasSlide: false,
    files: [],
} satisfies Partial<Song>;

describe("normalizeSong (pure, synthetic fixtures)", () => {
    it("treats a blank title as absent even when the raw is_bilingual flag says otherwise", () => {
        const song = normalizeSong(
            {
                slug: "00001",
                "eng-title": "Fixture Title",
                "vi-title": "",
                is_bilingual: true,
                author: "A",
                genre: ["Praising"],
                PIC: "P",
                "en-url": "https://example.com/en",
                "sheet-url": "https://example.com/sheet.pdf",
                "key chord": "C",
            },
            false,
        );

        expect(song.viTitle).toBeUndefined();
        expect(song.isBilingual).toBe(false);
    });

    it("derives isBilingual from both titles being non-blank", () => {
        const song = normalizeSong(
            {
                slug: "00001",
                "eng-title": "Fixture Title",
                "vi-title": "Tiêu Đề",
                is_bilingual: false, // intentionally wrong — should still be derived as true
                author: "A",
                genre: ["Praising"],
                PIC: "P",
                "en-url": "https://example.com/en",
                "sheet-url": "https://example.com/sheet.pdf",
                "key chord": "C",
            },
            false,
        );

        expect(song.isBilingual).toBe(true);
    });

    it('treats a lone "-" as blank', () => {
        const song = normalizeSong(
            {
                slug: "00001",
                "eng-title": "Fixture Title",
                "vi-title": "-",
                is_bilingual: true,
                author: "-",
                genre: [],
                PIC: " - ",
                "key chord": "",
            },
            false,
        );

        expect(song.viTitle).toBeUndefined();
        expect(song.isBilingual).toBe(false);
        expect(song.author).toBe("");
        expect(song.performedBy).toBe("");
    });

    it("passes through the hasSlide flag as given", () => {
        const raw = {
            slug: "00001",
            "eng-title": "Fixture Title",
            is_bilingual: false,
            author: "A",
            genre: ["Praising"],
            PIC: "P",
            "en-url": "https://example.com/en",
            "sheet-url": "https://example.com/sheet.pdf",
            "key chord": "C",
        };
        expect(normalizeSong(raw, true).hasSlide).toBe(true);
        expect(normalizeSong(raw, false).hasSlide).toBe(false);
    });
});

describe("titleFor / urlFor (pure, synthetic fixtures)", () => {
    it("prefers the active language's title and falls back when only one exists", () => {
        const bilingual: Song = { ...baseFixture, engTitle: "English", viTitle: "Vietnamese", isBilingual: true };
        expect(titleFor(bilingual, "en")).toBe("English");
        expect(titleFor(bilingual, "vi")).toBe("Vietnamese");

        const viOnly: Song = { ...baseFixture, viTitle: "Vietnamese only", isBilingual: false };
        expect(titleFor(viOnly, "en")).toBe("Vietnamese only");
        expect(titleFor(viOnly, "vi")).toBe("Vietnamese only");
    });

    it("falls back to the slug when neither title exists", () => {
        const untitled: Song = { ...baseFixture, isBilingual: false };
        expect(titleFor(untitled, "en")).toBe("00001");
    });

    it("prefers the active language's url and falls back when only one exists", () => {
        const both: Song = {
            ...baseFixture,
            isBilingual: false,
            engUrl: "https://example.com/en",
            viUrl: "https://example.com/vi",
        };
        expect(urlFor(both, "en")).toBe("https://example.com/en");
        expect(urlFor(both, "vi")).toBe("https://example.com/vi");

        const engOnly: Song = { ...baseFixture, isBilingual: false, engUrl: "https://example.com/en" };
        expect(urlFor(engOnly, "vi")).toBe("https://example.com/en");
    });

    it("returns undefined when neither url exists", () => {
        const noUrl: Song = { ...baseFixture, isBilingual: false };
        expect(urlFor(noUrl, "en")).toBeUndefined();
    });
});
