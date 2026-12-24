import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryFiles from "@/components/library/CategoryFiles";
import { getRepoFiles } from "@/lib/data/library";
import { libraryCategories } from "@/lib/ui/library-categories";

type Props = { params: Promise<{ category: string }> };

const allCategories = () => libraryCategories(getRepoFiles().map((file) => file.category));

export const dynamicParams = false;

export function generateStaticParams() {
    return allCategories().map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { category } = await params;
    return { title: allCategories().find(({ slug }) => slug === category)?.label.vi };
}

export default async function LibraryCategoryPage({ params }: Props) {
    const { category: slug } = await params;
    const category = allCategories().find((item) => item.slug === slug);
    if (!category) notFound();
    return (
        <CategoryFiles category={category} files={getRepoFiles().filter((file) => file.category === category.folder)} />
    );
}
