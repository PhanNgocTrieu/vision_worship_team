"use client";

import Link from "next/link";
import { useState } from "react";
import FileGallery from "@/components/library/FileGallery";
import FileList from "@/components/library/FileList";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { LibraryCategory } from "@/lib/ui/library-categories";
import type { RepoFile } from "@/lib/data/library";

export default function CategoryFiles({ category, files }: { category: LibraryCategory; files: RepoFile[] }) {
    const { t, lang } = useLanguage();
    const [view, setView] = useState(category.view);
    const Files = view === "gallery" ? FileGallery : FileList;

    const folders = new Map<string, RepoFile[]>();
    for (const file of files) folders.set(file.folder, [...(folders.get(file.folder) ?? []), file]);

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <Link href="/library" className="text-sm text-mut hover:text-txt">
                ← {t("navLibrary")}
            </Link>

            <div className="mb-6 mt-6 flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="pagetitle break-words">{category.label[lang]}</h1>
                    <p className="mt-2 text-txt2">{category.description?.[lang]}</p>
                </div>
                {files.length > 0 && (
                    <div className="seg" role="group" aria-label={t("viewAs")}>
                        {(["list", "gallery"] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => setView(option)}
                                aria-pressed={view === option}
                                className={view === option ? "on" : undefined}
                            >
                                {t(option === "list" ? "viewList" : "viewGallery")}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {files.length === 0 ? (
                <p className="card px-6 py-16 text-center text-mut">{t("noDocs")}</p>
            ) : (
                <>
                    <p className="mb-3 text-sm text-mut">
                        {files.length} {t("filesUnit")}. {t("opensOnGithub")}
                    </p>
                    <div className="card divide-y divide-line overflow-hidden">
                        {[...folders].map(([folder, items], index) =>
                            folder === "" ? (
                                <Files key={folder} files={items} />
                            ) : (
                                // A gallery opens its first folder only, so the page does not load every image at once.
                                <details key={`${view}:${folder}`} open={view === "list" || index === 0}>
                                    <summary className="cursor-pointer bg-panel2 px-4 py-2.5 text-sm text-txt2 hover:text-txt">
                                        <span className="break-words font-medium">{folder.split("/").join(" / ")}</span>
                                        <span className="ml-2 text-mut">{items.length}</span>
                                    </summary>
                                    <Files files={items} />
                                </details>
                            ),
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
