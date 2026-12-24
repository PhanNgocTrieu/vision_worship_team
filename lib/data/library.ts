import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export type FileKind = "slide" | "document" | "image" | "audio" | "archive" | "other";

export interface RepoFile {
    /** Path inside the docs folder, e.g. "_sheets/song.pdf". */
    path: string;
    name: string;
    /** Folder path below the category folder ("" when the file sits directly in it). */
    folder: string;
    /** First folder inside the docs folder, or "" for a file directly in it. */
    category: string;
    kind: FileKind;
    size: number;
    /** Page on GitHub. */
    url: string;
    /** The file itself, for image previews. */
    rawUrl: string;
}

/** The team's documents. Everything else in the repo is the website. */
const DOCS_DIR = "_wst_docs";
const REPO = "PhanNgocTrieu/vision_worship_team";
const BRANCH = "God";

const KIND_BY_EXTENSION: Record<string, FileKind> = {
    pptx: "slide",
    ppt: "slide",
    pdf: "document",
    docx: "document",
    xlsx: "document",
    jpg: "image",
    jpeg: "image",
    png: "image",
    webp: "image",
    mp3: "audio",
    m4a: "audio",
    zip: "archive",
};

export function toRepoFile(filePath: string, size: number): RepoFile {
    // Shown and searched in NFC, but linked by the exact bytes git stores.
    const urlPath = `${BRANCH}/${DOCS_DIR}/${filePath.split("/").map(encodeURIComponent).join("/")}`;
    filePath = filePath.normalize("NFC");
    const parts = filePath.split("/");
    const name = parts[parts.length - 1];
    const extension = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
    return {
        path: filePath,
        name,
        category: parts.length > 1 ? parts[0] : "",
        folder: parts.slice(1, -1).join("/"),
        kind: KIND_BY_EXTENSION[extension] ?? "other",
        size,
        url: `https://github.com/${REPO}/blob/${urlPath}`,
        rawUrl: `https://raw.githubusercontent.com/${REPO}/${urlPath}`,
    };
}

let cache: RepoFile[] | null = null;

/**
 * Every file in the docs folder, except those git ignores and the .gitkeep files that hold empty folders. Build-time only.
 * Files not committed yet are listed too; their GitHub links work once pushed.
 */
export function getRepoFiles(): RepoFile[] {
    if (cache) return cache;
    const docsRoot = path.join(process.cwd(), DOCS_DIR);
    if (!fs.existsSync(docsRoot)) return (cache = []);
    // Run inside the docs folder, git prints paths relative to it.
    const output = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
        cwd: docsRoot,
        encoding: "utf-8",
    });
    cache = [...new Set(output.split("\0"))]
        .filter((file) => file && path.basename(file) !== ".gitkeep" && fs.existsSync(path.join(docsRoot, file)))
        .map((file) => toRepoFile(file, fs.statSync(path.join(docsRoot, file)).size))
        .sort((a, b) => a.path.localeCompare(b.path, "vi", { numeric: true }));
    return cache;
}
