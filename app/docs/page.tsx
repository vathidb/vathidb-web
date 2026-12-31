import { DocArticle } from "@/components/docs/DocArticle";
import { docMetadata, findDoc } from "@/lib/docs";

const page = findDoc("")!;

export const metadata = docMetadata(page);

export default function Docs() {
  return <DocArticle page={page} />;
}
