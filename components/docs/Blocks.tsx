import { type Block } from "@/data/docs/types";
import { headingId } from "@/data/docs";
import { CodeBlock } from "./CodeBlock";
import { RichText } from "./RichText";

const sizes = { 2: "mt-12 text-heading", 3: "mt-8 text-lead font-medium", 4: "mt-6 font-medium" };

// One docs page's content, block by block.
export function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    if ("h" in b) {
      const Tag = `h${b.level ?? 2}` as "h2";
      return (
        <Tag key={i} id={headingId(b.h)} className={`scroll-mt-24 ${sizes[b.level ?? 2]}`}>
          <RichText text={b.h} />
        </Tag>
      );
    }
    if ("code" in b) return <CodeBlock key={i} code={b.code} lang={b.lang} />;
    if ("table" in b) {
      const [head, ...rows] = b.table;
      return (
        <div key={i} className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-small">
            <thead className="opacity-65">
              <tr>
                {head.map((c, j) => (
                  <th
                    key={j}
                    scope="col"
                    className="border-b border-paper/15 py-2 pr-4 font-normal"
                  >
                    <RichText text={c} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((c, j) => (
                    <td key={j} className="border-b border-paper/10 py-2 pr-4 align-top">
                      <RichText text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if ("list" in b) {
      const List = b.ordered ? "ol" : "ul";
      return (
        <List
          key={i}
          className={`mt-4 space-y-2 pl-5 opacity-85 ${b.ordered ? "list-decimal" : "list-disc"}`}
        >
          {b.list.map((item, j) => (
            <li key={j}>
              <RichText text={item} />
            </li>
          ))}
        </List>
      );
    }
    return (
      <p key={i} className="mt-4 text-pretty opacity-85">
        <RichText text={b.p} />
      </p>
    );
  });
}
