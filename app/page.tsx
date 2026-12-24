import HomeContent from "@/components/home/HomeContent";
import { getRepoFiles } from "@/lib/data/library";
import { getAllSongs } from "@/lib/data/songs";

export default function HomePage() {
    return <HomeContent songCount={getAllSongs().length} fileCount={getRepoFiles().length} />;
}
