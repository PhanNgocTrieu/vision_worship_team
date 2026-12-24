import { describe, expect, it } from "vitest";
import { getRepoFiles, toRepoFile } from "@/lib/data/library";
import { filesForSong } from "@/lib/data/match-files";
import { libraryCategories } from "@/lib/ui/library-categories";

const file = (path: string) => toRepoFile(path, 1);
const matches = (title: string, path: string) => filesForSong([title], [file(path)]).length === 1;

describe("toRepoFile", () => {
    it("splits the path and escapes the link", () => {
        const result = file("video_songs/english/Praise & More #1.mp3");
        expect(result).toMatchObject({ category: "video_songs", folder: "english", kind: "audio" });
        expect(result.url).toMatch(/\/_wst_docs\/video_songs\/english\/Praise%20%26%20More%20%231\.mp3$/);
    });

    it("handles files directly in the docs folder", () => {
        expect(file("_reference_songs.xlsx")).toMatchObject({ category: "", folder: "", kind: "document" });
    });
});

describe("getRepoFiles", () => {
    it("lists the documents but not the website's own files", () => {
        const files = getRepoFiles();
        expect(files.some((f) => /^(app|lib|public|package\.json)/.test(f.path))).toBe(false);
        expect(files.some((f) => f.name === ".DS_Store" || f.name === ".gitkeep")).toBe(false);
    });
});

describe("libraryCategories", () => {
    it("adds folders that have no entry, with unique slugs", () => {
        const configured = libraryCategories([]);
        const all = libraryCategories(["_sheets", "", "Hướng dẫn", "_books"]);
        const extra = all.slice(configured.length);
        expect(extra.map((c) => [c.slug, c.label.vi])).toEqual([
            ["books-2", "_books"],
            ["huong-dan", "Hướng dẫn"],
            ["other", "Khác"],
        ]);
        expect(new Set(all.map((c) => c.slug)).size).toBe(all.length);
    });
});

describe("filesForSong", () => {
    it("matches the naming habits used in this repo", () => {
        expect(matches("Reckless love", "_worship_song/_slide/_Reckless_Love.pptx")).toBe(true);
        expect(matches("Our God", "_worship_song/_LivingHope_MightyToSave_OurGod.pptx")).toBe(true);
        expect(matches("Holy Forever", "video_songs/Done_Chris Tomlin - Holy Forever (Lyric Video).mp3")).toBe(true);
        expect(matches("Con tôn cao Ngài", "_worship_song/_con_ton_cao_Ngai.pptx")).toBe(true);
        expect(matches("Christ is enough", "_translated_songs/_Christ_is_enough/_christ_translated.docx")).toBe(true);
    });

    it("needs the whole title, and skips images", () => {
        expect(matches("At the cross", "_worship_song/_X_DownAtTheCross_Y.pptx")).toBe(false);
        expect(matches("Egypt", "_worship_song/_img_source/_Egypt/Slide1.png")).toBe(false);
        expect(filesForSong([undefined], [file("a/b.pptx")])).toEqual([]);
    });
});
