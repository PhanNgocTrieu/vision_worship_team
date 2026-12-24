"use client";

import PageHeading from "@/components/layout/PageHeading";
import SongsExplorer from "@/components/song/SongsExplorer";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Song } from "@/lib/data/songs";

export default function SongsPageContent({ songs }: { songs: Song[] }) {
    const { t, lang } = useLanguage();

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <PageHeading title={t("navSongs")} intro={t("songsIntro")} />
            {songs.length === 0 ? (
                <p className="text-center text-mut">{t("noSongsYet")}</p>
            ) : (
                // Remount on language switch: resets stale filter/sort selections that
                // don't apply to the newly visible (language-filtered) song subset.
                <SongsExplorer key={lang} songs={songs} />
            )}
        </div>
    );
}
