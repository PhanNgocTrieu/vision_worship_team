import type { Metadata } from "next";
import LibraryExplorer from "@/components/library/LibraryExplorer";
import { getRepoFiles } from "@/lib/data/library";

export const metadata: Metadata = { title: "Tài liệu" };

export default function LibraryPage() {
  return <LibraryExplorer files={getRepoFiles()} />;
}
