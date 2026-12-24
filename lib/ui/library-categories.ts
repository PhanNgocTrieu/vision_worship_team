import type { Lang } from "@/lib/i18n/dictionary";

export type LibraryView = "list" | "gallery";

export interface LibraryCategory {
    /** URL part: /library/<slug>/ */
    slug: string;
    /** Folder inside _wst_docs/ ("" for files placed directly in it). */
    folder: string;
    label: Record<Lang, string>;
    description?: Record<Lang, string>;
    /** How the files are shown first. Visitors can switch. */
    view: LibraryView;
}

/**
 * The library's categories, in display order. To add one: create a folder in _wst_docs/ and an entry here.
 * A folder without an entry still shows up, as a list under its own name.
 */
const CATEGORIES: LibraryCategory[] = [
    {
        slug: "sheets",
        folder: "_sheets",
        label: { vi: "Bản nhạc", en: "Sheet music" },
        description: { vi: "Sheet nhạc và hợp âm cho ban nhạc.", en: "Sheet music and chords for the band." },
        view: "list",
    },
    {
        slug: "translated-songs",
        folder: "_translated_songs",
        label: { vi: "Bài hát dịch", en: "Translated songs" },
        description: { vi: "Lời dịch, mỗi bài một thư mục.", en: "Translations, one folder per song." },
        view: "list",
    },
    {
        slug: "covers",
        folder: "_worship_cover_create",
        label: { vi: "Ảnh bìa", en: "Cover images" },
        description: { vi: "Ảnh bìa cho các buổi thờ phượng.", en: "Cover images for worship services." },
        view: "gallery",
    },
    {
        slug: "bible-learning",
        folder: "_bible_learning",
        label: { vi: "Học Kinh Thánh", en: "Bible learning" },
        description: { vi: "Bài học, slide và bản đồ.", en: "Lessons, slides and maps." },
        view: "list",
    },
    {
        slug: "books",
        folder: "_books_for_wst",
        label: { vi: "Sách", en: "Books" },
        description: { vi: "Sách và bài đọc cho team.", en: "Books and reading for the team." },
        view: "list",
    },
];

const toSlug = (folder: string) =>
    folder
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

/** Every configured category, then the folders that have files but no entry above. */
export function libraryCategories(foldersInUse: string[]): LibraryCategory[] {
    const known = new Set(CATEGORIES.map((category) => category.folder));
    const slugs = new Set(CATEGORIES.map((category) => category.slug));
    const extra = [...new Set(foldersInUse)]
        .filter((folder) => !known.has(folder))
        .sort((a, b) => Number(a === "") - Number(b === "") || a.localeCompare(b, "vi"))
        .map((folder): LibraryCategory => {
            const base = toSlug(folder) || "other";
            let slug = base;
            for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
            slugs.add(slug);
            const label = folder ? { vi: folder, en: folder } : { vi: "Khác", en: "Other" };
            return { slug, folder, label, view: "list" };
        });
    return [...CATEGORIES, ...extra];
}
