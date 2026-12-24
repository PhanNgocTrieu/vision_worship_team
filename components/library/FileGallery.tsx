"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import type { RepoFile } from "@/lib/data/library";

export default function FileGallery({ files }: { files: RepoFile[] }) {
    const { t } = useLanguage();
    return (
        <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
            {files.map((file) => (
                <li key={file.path} className="min-w-0">
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="group block">
                        <span className="flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-line bg-panel2 text-sm font-medium text-mut group-hover:border-acc">
                            {file.kind === "image" ? (
                                // eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer
                                <img src={file.rawUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                            ) : (
                                t(`kind_${file.kind}`)
                            )}
                        </span>
                        <span
                            className="mt-1.5 block truncate text-sm text-txt2 group-hover:text-txt"
                            title={file.name}
                        >
                            {file.name}
                        </span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
