import type { Metadata } from "next";
import LibraryHome from "@/components/library/LibraryHome";
import { getRepoFiles } from "@/lib/data/library";
import { libraryCategories } from "@/lib/ui/library-categories";

export const metadata: Metadata = { title: "Tài liệu" };

export default function LibraryPage() {
    const files = getRepoFiles();
    return <LibraryHome categories={libraryCategories(files.map((file) => file.category))} files={files} />;
}
