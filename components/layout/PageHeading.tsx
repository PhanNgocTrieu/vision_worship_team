export default function PageHeading({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-semibold tracking-tight text-navy-900">{title}</h1>
      <p className="mt-2 max-w-2xl text-navy-500">{intro}</p>
    </div>
  );
}
