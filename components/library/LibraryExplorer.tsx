"use client";

import { useMemo, useState } from "react";
import FileList from "@/components/library/FileList";
import PageHeading from "@/components/layout/PageHeading";
import Select from "@/components/ui/Select";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { categoryLabel, sortCategories } from "@/lib/ui/library-categories";
import type { FileKind, RepoFile } from "@/lib/data/library";

const ALL = "all";
const KINDS: FileKind[] = ["slide", "document", "image", "audio", "archive", "other"];
/** Folders of mostly images (slides exported as pictures): listed after the real documents, and closed by default. */
const isImageFolder = (files: RepoFile[]) => files.filter((file) => file.kind === "image").length > files.length / 2;

/** Case-, diacritic- and separator-insensitive, so "tôn cao" finds "_con_ton_cao_Ngai.pptx". */
const searchable = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d").replace(/[_\s]+/g, " ").trim();

export default function LibraryExplorer({ files }: { files: RepoFile[] }) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [kind, setKind] = useState(ALL);

  const categories = useMemo(() => sortCategories([...new Set(files.map((f) => f.category))]), [files]);
  const kinds = useMemo(() => KINDS.filter((k) => files.some((f) => f.kind === k)), [files]);

  const filtered = useMemo(() => {
    const words = searchable(query).split(" ").filter(Boolean);
    return files.filter((file) => {
      if (category !== ALL && file.category !== category) return false;
      if (kind !== ALL && file.kind !== kind) return false;
      const haystack = searchable(file.path);
      return words.every((word) => haystack.includes(word));
    });
  }, [files, query, category, kind]);

  const groups = useMemo(
    () =>
      sortCategories([...new Set(filtered.map((f) => f.category))]).map((id) => {
        const folders = new Map<string, RepoFile[]>();
        for (const file of filtered) {
          if (file.category !== id) continue;
          folders.set(file.folder, [...(folders.get(file.folder) ?? []), file]);
        }
        return { id, folders: [...folders].sort(([, a], [, b]) => Number(isImageFolder(a)) - Number(isImageFolder(b))) };
      }),
    [filtered]
  );

  const searching = query.trim() !== "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeading title={t("navLibrary")} intro={t("libraryIntro")} />

      <div className="mb-6 grid gap-2 rounded-xl border border-cream-300 bg-white p-4 sm:grid-cols-[2fr_1fr_1fr]">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("librarySearch")}
          aria-label={t("librarySearch")}
          className="w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400"
        />
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t("allCategories")}>
          <option value={ALL}>{t("allCategories")}</option>
          {categories.map((id) => (
            <option key={id} value={id}>{categoryLabel(id, lang)}</option>
          ))}
        </Select>
        <Select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={t("allKinds")}>
          <option value={ALL}>{t("allKinds")}</option>
          {kinds.map((k) => (
            <option key={k} value={k}>{t(`kind_${k}`)}</option>
          ))}
        </Select>
      </div>

      <p className="mb-4 text-sm text-navy-400" aria-live="polite">
        {filtered.length} {t("filesUnit")}
      </p>

      {groups.length === 0 && <p className="py-10 text-center text-navy-400">{t("noFiles")}</p>}

      <div className="space-y-8">
        {groups.map(({ id, folders }) => (
          <section key={id}>
            <h2 className="mb-3 text-navy-900">{categoryLabel(id, lang)}</h2>
            <div className="divide-y divide-cream-300 overflow-hidden rounded-xl border border-cream-300 bg-white">
              {folders.map(([folder, items]) =>
                folder === "" ? (
                  <FileList key={folder} files={items} />
                ) : (
                  // Key includes `searching` so a new search re-applies the default open state.
                  <details key={`${folder}:${searching}`} open={searching || !isImageFolder(items)}>
                    <summary className="cursor-pointer bg-cream-100 px-4 py-2.5 text-sm text-navy-700 hover:text-navy-900">
                      <span className="break-words font-medium">{folder.split("/").join(" / ")}</span>
                      <span className="ml-2 text-navy-400">{items.length}</span>
                    </summary>
                    <FileList files={items} />
                  </details>
                )
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
