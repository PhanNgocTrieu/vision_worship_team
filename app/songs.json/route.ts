import { getAllSongs } from "@/lib/data/songs";

export const dynamic = "force-static";

/** The catalog as the slide maker needs it (public/slide-maker/js/catalog.js). Exported as a static file. */
export function GET() {
    return Response.json(
        getAllSongs().map((song) => ({
            slug: song.slug,
            vi: song.viTitle ?? "",
            en: song.engTitle ?? "",
            artist: song.performedBy || song.author,
        })),
    );
}
