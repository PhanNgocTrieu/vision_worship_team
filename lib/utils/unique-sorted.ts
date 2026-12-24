/**
 * Pure, no `fs` dependency — safe to import from both server and client code.
 * Drops blanks: incomplete data (an unfilled author/performer field) should
 * shrink the option list, not add a mystery empty entry to it.
 */
export function uniqueSorted(values: string[]): string[] {
    return Array.from(new Set(values.map((v) => v.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));
}
