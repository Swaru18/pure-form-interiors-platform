export function Legal({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <div className="wrap grid gap-12 pb-24 pt-14 lg:grid-cols-[1fr_1.4fr] lg:pt-20">
      <h1 className="t-page">{title}</h1>
      <div className="space-y-9">
        <p className="border-[1.5px] border-accent p-4">Draft for review. The business should have this checked by a qualified adviser before launch.</p>
        {sections.map(([h, t]) => <section key={h}><h2 className="t-title">{h}</h2><p className="mt-3 max-w-2xl text-muted">{t}</p></section>)}
      </div>
    </div>
  );
}
