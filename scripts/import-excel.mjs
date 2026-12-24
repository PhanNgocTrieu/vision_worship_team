#!/usr/bin/env node
// Converts a .xlsx song list into data/song_list_000N.json shards.
//
// Usage: pnpm import:excel <path-to-file.xlsx>
//
// Expected sheet layout (first sheet in the workbook):
//   - Row 1 = headers. Column order does not matter; blank and unknown columns are ignored.
//   - One song per row, headers matching the field names in data/data-format.json:
//     slug, eng-title, vi-title, author, genre, PIC, en-url, vi-url, sheet-url, key chord
//   - `genre` can hold multiple values in one cell, comma-separated (e.g. "Praising, Christmas").
//   - `is_bilingual` is derived automatically (both titles present) — you don't need that column.
//   - `slug` is a number, zero-padded here to 5 digits ("0042" → "00042"), also used as the filename for that song's
//     slide deck at public/slides/{slug}.pptx. Leave it blank and the script assigns the next
//     unused number — review the warnings this script prints if you want specific numbers instead.
//   - A cell holding just "-" counts as blank. Every other column/cell may be blank — incomplete rows import fine as empty strings/arrays,
//     to fill in later (in the spreadsheet or directly in data/song_list_*.json).
//
// This OVERWRITES every existing data/song_list_*.json — the Excel file becomes the source of
// truth. It never touches data/data-format.json. Run it by hand whenever the spreadsheet changes;
// per CLAUDE.md, imports never run as part of the site itself (no server, no request handlers).

import { existsSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import XLSX from "xlsx";
import { z } from "zod";

const DATA_DIR = path.join(process.cwd(), "data");
const SONGS_PER_FILE = 50;

const KNOWN_COLUMNS = [
    "slug",
    "eng-title",
    "vi-title",
    "is_bilingual",
    "author",
    "genre",
    "PIC",
    "en-url",
    "vi-url",
    "sheet-url",
    "key chord",
];

// Deliberately lenient, matching lib/data/songs.ts's schema: incomplete rows
// (a spreadsheet still being filled in) import fine — missing/blank fields
// just mean that info isn't shown yet, not an import failure. Only `slug`
// has a real format constraint, since it drives routing and the
// public/slides/{slug}.pptx filename convention.
const songRecordSchema = z.object({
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

// Spellings used in the spreadsheet → the field name used in the JSON.
const COLUMN_ALIASES = { "key-chord": "key chord", "is-bilingual": "is_bilingual", pic: "PIC" };

/** Trimmed cell text; a lone dash means "not filled in". */
function cellText(value) {
    const text = String(value ?? "").trim();
    return /^[-–—]$/.test(text) ? "" : text;
}

/** "42" / "0042" → "00042"; anything that isn't a number is left for the schema to reject. */
const normalizeSlug = (slug) => (/^\d{1,5}$/.test(slug) ? slug.padStart(5, "0") : slug);

function fail(message) {
    console.error(message);
    process.exit(1);
}

const filePath = process.argv[2];
if (!filePath) fail("Usage: pnpm import:excel <path-to-file.xlsx>");
if (!existsSync(filePath)) fail(`File not found: ${filePath}`);

const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" });

if (rows.length < 2) fail("The sheet needs a header row plus at least one song row.");

// Rows from sheet_to_json can be ragged (trailing blank cells dropped) — pad them
// all to the same width so columns stay aligned.
const width = Math.max(...rows.map((row) => row.length));
function padRow(row) {
    const padded = row.slice();
    while (padded.length < width) padded.push("");
    return padded;
}

const headerRow = padRow(rows[0]).map((h) => {
    const name = String(h).trim();
    return COLUMN_ALIASES[name] ?? name;
});
if (!headerRow.includes("eng-title") && !headerRow.includes("vi-title")) {
    fail("Row 1 must be the header row, with an eng-title and/or vi-title column.");
}

const unknownColumns = headerRow.filter((h) => h && !KNOWN_COLUMNS.includes(h));
if (unknownColumns.length > 0) {
    console.warn(`Ignoring unrecognized column(s): ${unknownColumns.join(", ")}`);
}

// Pre-scan explicit slugs so auto-generated ones never collide with them.
const usedSlugs = new Set();
rows.slice(1).forEach((rawRow) => {
    const row = padRow(rawRow);
    const slugIdx = headerRow.indexOf("slug");
    const value = slugIdx === -1 ? "" : normalizeSlug(cellText(row[slugIdx]));
    if (value) usedSlugs.add(value);
});

let nextSlugCandidate = 1;
function nextAvailableSlug() {
    let candidate = String(nextSlugCandidate).padStart(5, "0");
    while (usedSlugs.has(candidate)) {
        nextSlugCandidate += 1;
        if (nextSlugCandidate > 99999) fail("Ran out of 5-digit slugs (00000–99999) to auto-assign.");
        candidate = String(nextSlugCandidate).padStart(5, "0");
    }
    nextSlugCandidate += 1;
    return candidate;
}

const songs = [];
const seenSlugs = new Map();
let autoSlugCount = 0;

rows.slice(1).forEach((rawRow, i) => {
    const excelRowNumber = i + 2; // +1 for the header row, +1 for 1-based row numbers
    const row = padRow(rawRow);

    if (row.every((cell) => String(cell).trim() === "")) return;

    const raw = {};
    headerRow.forEach((col, idx) => {
        if (col) raw[col] = cellText(row[idx]);
    });

    const engTitle = raw["eng-title"] || undefined;
    const viTitle = raw["vi-title"] || undefined;

    let slug = normalizeSlug(raw.slug ?? "");
    if (!slug) {
        slug = nextAvailableSlug();
        usedSlugs.add(slug);
        autoSlugCount += 1;
        console.warn(`Row ${excelRowNumber}: no slug given, assigned "${slug}".`);
    }

    const genre = (raw.genre || "")
        .split(/[,\n]/)
        .map((g) => g.trim())
        .filter(Boolean);
    if (genre.length > 3) {
        console.warn(`Row ${excelRowNumber} ("${slug}"): more than 3 genres given, keeping the first 3.`);
        genre.length = 3;
    }

    const record = {
        slug,
        ...(engTitle ? { "eng-title": engTitle } : {}),
        ...(viTitle ? { "vi-title": viTitle } : {}),
        is_bilingual: Boolean(engTitle) && Boolean(viTitle),
        author: raw.author || "",
        genre,
        PIC: raw["PIC"] || "",
        ...(raw["en-url"] ? { "en-url": raw["en-url"] } : {}),
        ...(raw["vi-url"] ? { "vi-url": raw["vi-url"] } : {}),
        "sheet-url": raw["sheet-url"] || "",
        "key chord": raw["key chord"] || "",
    };

    const parsed = songRecordSchema.safeParse(record);
    if (!parsed.success) {
        console.error(`Row ${excelRowNumber} ("${slug}") is invalid:`);
        for (const issue of parsed.error.issues) {
            console.error(`  - ${issue.path.join(".") || "(record)"}: ${issue.message}`);
        }
        process.exit(1);
    }

    if (seenSlugs.has(slug)) {
        fail(`Row ${excelRowNumber}: duplicate slug "${slug}" (already used on row ${seenSlugs.get(slug)}).`);
    }
    seenSlugs.set(slug, excelRowNumber);

    songs.push(parsed.data);
});

if (songs.length === 0) fail("No songs found in the sheet.");

// Overwrite every existing shard — the Excel file is the source of truth.
const existingShards = readdirSync(DATA_DIR).filter((f) => /^song_list_\d+\.json$/.test(f));
for (const file of existingShards) {
    unlinkSync(path.join(DATA_DIR, file));
}

const chunkCount = Math.ceil(songs.length / SONGS_PER_FILE);
for (let i = 0; i < chunkCount; i++) {
    const chunk = songs.slice(i * SONGS_PER_FILE, (i + 1) * SONGS_PER_FILE);
    const fileName = `song_list_${String(i + 1).padStart(4, "0")}.json`;
    writeFileSync(path.join(DATA_DIR, fileName), `${JSON.stringify(chunk, null, 4)}\n`, "utf-8");
    console.log(`Wrote ${chunk.length} songs to data/${fileName}`);
}

console.log(`\nDone: ${songs.length} songs across ${chunkCount} file(s).`);
if (autoSlugCount > 0) {
    console.log(
        `${autoSlugCount} song(s) got an auto-generated slug — review the warnings above and data/song_list_*.json if you want to adjust them.`,
    );
}
