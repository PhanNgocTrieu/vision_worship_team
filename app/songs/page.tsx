import type { Metadata } from "next";
import SongsPageContent from "@/components/song/SongsPageContent";
import { getAllSongs } from "@/lib/data/songs";

export const metadata: Metadata = { title: "Bài hát" };

export default function SongsPage() {
    return <SongsPageContent songs={getAllSongs()} />;
}
