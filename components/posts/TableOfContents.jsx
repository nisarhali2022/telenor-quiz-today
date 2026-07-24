export default function TableOfContents({ toc, defaultExpanded = false }) {
  if (!toc || toc.length === 0) return null;

  return (
    <section className="rounded-md border border-slate-200 bg-[#f4f7fb] px-4 py-3 mb-6">
      <details className="group" open={defaultExpanded}>
        <summary className="flex w-full cursor-pointer list-none items-center justify-between text-left [&::-webkit-details-marker]:hidden">
          <span className="font-heading text-base font-bold text-[#152b47]">
            Table of Contents
          </span>
          <span className="text-[#152b47] transition-colors hover:text-primary">
            <svg
              className="h-5 w-5 rotate-180 transform transition-transform duration-200 group-open:rotate-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </span>
        </summary>

        <nav className="mt-5">
          <ul className="list-none space-y-2.5 m-0 p-0">
            {toc.map((item, index) => {
              // Calculate left margin based on heading level
              let mlClass = 'ml-5'; // Default for h1
              if (item.level === 2) mlClass = 'ml-10';
              if (item.level === 3) mlClass = 'ml-16';
              if (item.level === 4) mlClass = 'ml-20';
              if (item.level > 4) mlClass = 'ml-24';

              return (
                <li 
                  key={`${item.id}-${index}`}
                  className={`${mlClass} list-disc text-slate-700 marker:text-slate-700`}
                >
                  <a 
                    href={`#${item.id}`} 
                    className="underline decoration-slate-400 decoration-1 underline-offset-[3px] hover:text-primary hover:decoration-primary transition-colors"
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </details>
    </section>
  );
}
