export default function PageHeading({ title, intro }: { title: string; intro: string }) {
    return (
        <div className="mb-6">
            <h1 className="pagetitle">{title}</h1>
            <p className="mt-2 max-w-2xl text-txt2">{intro}</p>
        </div>
    );
}
