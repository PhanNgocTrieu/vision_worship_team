"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import FileList from "@/components/library/FileList";
import PageHeading from "@/components/layout/PageHeading";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { LibraryCategory } from "@/lib/ui/library-categories";
import type { RepoFile } from "@/lib/data/library";

/** Case-, diacritic- and separator-insensitive, so "tôn cao" finds "_con_ton_cao_Ngai.pptx". */
const searchable = (text: string) =>
    text
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/đ/g, "d")
        .replace(/[_\s]+/g, " ")
        .trim();

export default function LibraryHome({ categories, files }: { categories: LibraryCategory[]; files: RepoFile[] }) {
    const { t, lang } = useLanguage();
    const [query, setQuery] = useState("");

    const words = searchable(query).split(" ").filter(Boolean);
    const index = useMemo(() => files.map((file) => ({ file, text: searchable(file.path) })), [files]);
    const found = index.filter(({ text }) => words.every((word) => text.includes(word))).map(({ file }) => file);

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <PageHeading title={t("navLibrary")} intro={t("libraryIntro")} />

            {files.length > 0 && (
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={t("librarySearch")}
                    aria-label={t("librarySearch")}
                    className="field mb-6"
                />
            )}

            {words.length > 0 ? (
                <>
                    <p className="mb-3 text-sm text-mut" aria-live="polite">
                        {found.length > 0 ? `${found.length} ${t("filesUnit")}` : t("noFiles")}
                    </p>
                    {found.length > 0 && (
                        <div className="card overflow-hidden">
                            <FileList files={found} />
                        </div>
                    )}
                </>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => {
                        const count = files.filter((file) => file.category === category.folder).length;
                        return (
                            <Link
                                key={category.slug}
                                href={`/library/${category.slug}`}
                                className="card flex flex-col p-6 hover:!border-acc"
                            >
                                <h2 className="break-words text-txt">{category.label[lang]}</h2>
                                <p className="mt-2 flex-1 text-sm text-txt2">{category.description?.[lang]}</p>
                                <p className={`mt-5 text-sm font-medium ${count > 0 ? "text-acc-txt" : "text-mut"}`}>
                                    {count > 0 ? `${count} ${t("filesUnit")}` : t("comingSoon")}
                                </p>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
