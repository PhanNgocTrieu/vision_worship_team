const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * The slide maker is a plain static app in public/, not a Next route: link to it
 * with <a>, never <Link>. "index.html" is spelled out because `next dev` doesn't
 * serve a folder's index file.
 */
export function slideMakerUrl(songSlug?: string): string {
    return `${basePath}/slide-maker/index.html${songSlug ? `?song=${songSlug}` : ""}`;
}
