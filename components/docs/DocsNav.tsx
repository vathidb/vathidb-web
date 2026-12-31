import Link from "next/link";
import { docPath, docs } from "@/data/docs";

const groups = [...new Set(docs.map((d) => d.group))];

// The sidebar: every docs page by group, the current one marked.
export function DocsNav({ current }: { current: string }) {
  return (
    <nav aria-label="Docs" className="text-small">
      {groups.map((group) => (
        <div key={group} className="mb-6">
          <p className="mb-2 opacity-60">{group}</p>
          <ul>
            {docs
              .filter((d) => d.group === group)
              .map(({ slug, title }) => (
                <li key={slug}>
                  <Link
                    href={docPath(slug)}
                    aria-current={slug === current ? "page" : undefined}
                    className="-ml-3 flex min-h-9 items-center border-l border-transparent pl-3 opacity-75 hover:opacity-100 aria-[current=page]:border-sky aria-[current=page]:text-sky aria-[current=page]:opacity-100"
                  >
                    {title}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
