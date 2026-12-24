import type { RepoFile } from "@/lib/data/library";

/** Lowercase letters and digits only, no diacritics: "Đấng mở đường" → "dangmoduong". */
function normalize(text: string): string {
    return text
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/đ/g, "d")
        .replace(/[^\p{L}\p{N}]/gu, "");
}

/**
 * The song titles a file name may stand for. Names here follow a few habits:
 *   _Reckless_Love.pptx                      underscores are spaces
 *   _LivingHope_MightyToSave_OurGod.pptx     one title per underscore part
 *   Done_Chris Tomlin - Holy Forever (Lyric Video).mp3
 */
function titlesInFileName(name: string): Set<string> {
    const stem = name.replace(/\.[^.]+$/, "");
    const parts = [stem, ...stem.split("_"), ...stem.replace(/^(Done|Pass)_/i, "").split(/ - |_|\(|\[|\)|\]/)];
    return new Set(parts.map(normalize).filter(Boolean));
}

const SONG_FILE_KINDS = new Set(["slide", "document", "audio"]);

/** Repo files named exactly after one of the titles (whole-title match, so "At the cross" ≠ "Down at the cross"). */
export function filesForSong(titles: (string | undefined)[], files: RepoFile[]): RepoFile[] {
    const wanted = titles
        .filter((title): title is string => Boolean(title))
        .map(normalize)
        .filter(Boolean);
    if (wanted.length === 0) return [];
    return files.filter((file) => {
        if (!SONG_FILE_KINDS.has(file.kind)) return false;
        const found = titlesInFileName(file.name);
        // Translations live in a folder named after the song.
        const folder = file.folder.split("/").pop();
        if (folder) found.add(normalize(folder));
        return wanted.some((title) => found.has(title));
    });
}
