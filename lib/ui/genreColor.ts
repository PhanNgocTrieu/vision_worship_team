// Kept in harmony with logo.png's navy/gold palette, plus a few muted
// complements so genres stay distinguishable without clashing.
/** Also used for the song key. */
export const GOLD_TONE = "bg-gold-100 text-gold-700 dark:bg-gold-700/40 dark:text-gold-200";

const palette = [
    "bg-navy-100 text-navy-700 dark:bg-navy-600 dark:text-navy-100",
    GOLD_TONE,
    "bg-teal-50 text-teal-700 dark:bg-teal-900/70 dark:text-teal-100",
    "bg-rose-50 text-rose-700 dark:bg-rose-900/60 dark:text-rose-100",
    "bg-stone-100 text-stone-700 dark:bg-stone-700 dark:text-stone-100",
] as const;

export function genreColorClass(genre: string): string {
    let hash = 0;
    for (let i = 0; i < genre.length; i++) {
        hash = (hash * 31 + genre.charCodeAt(i)) >>> 0;
    }
    return palette[hash % palette.length];
}
