import type { Lang } from "@/lib/i18n/dictionary";

interface Category {
  id: string;
  label: Record<Lang, string>;
}

/** Display order and names of the folders in _wst_docs. A new folder still shows up, under its own name. */
const CATEGORIES: Category[] = [
  { id: "_sheets", label: { vi: "Bản nhạc", en: "Sheet music" } },
  { id: "_translated_songs", label: { vi: "Bài hát dịch", en: "Translated songs" } },
  { id: "_worship_cover_create", label: { vi: "Ảnh bìa", en: "Cover images" } },
  { id: "_bible_learning", label: { vi: "Học Kinh Thánh", en: "Bible learning" } },
  { id: "_books_for_wst", label: { vi: "Sách", en: "Books" } },
  { id: "", label: { vi: "Khác", en: "Other" } },
];

export function categoryLabel(id: string, lang: Lang): string {
  return CATEGORIES.find((category) => category.id === id)?.label[lang] ?? id;
}

export function sortCategories(ids: string[]): string[] {
  const rank = (id: string) => {
    const index = CATEGORIES.findIndex((category) => category.id === id);
    return index === -1 ? CATEGORIES.length : index;
  };
  return [...ids].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}
