"use client";

import Badge from "@/components/ui/Badge";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { formatSize } from "@/lib/ui/format-size";
import type { RepoFile } from "@/lib/data/library";

export default function FileList({ files }: { files: RepoFile[] }) {
  const { t } = useLanguage();
  return (
    <ul className="divide-y divide-cream-200">
      {files.map((file) => (
        <li key={file.path} className="flex items-center gap-3 px-4 py-2.5 text-sm">
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 flex-1 break-words font-medium text-navy-800 hover:text-navy-600 hover:underline"
          >
            {file.name}
          </a>
          <Badge label={t(`kind_${file.kind}`)} variant="muted" />
          <span className="w-16 shrink-0 text-right tabular-nums text-navy-400">{formatSize(file.size)}</span>
        </li>
      ))}
    </ul>
  );
}
