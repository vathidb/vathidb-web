import { access } from "./access";
import { documents } from "./documents";
import { introduction } from "./introduction";
import { operations } from "./operations";
import { quickStart } from "./quick-start";
import { reference } from "./reference";

// Every docs page, in reading order; the sidebar and the previous/next links follow it.
export const docs = [introduction, quickStart, documents, access, operations, ...reference];

export const docPath = (slug: string) => (slug ? `/docs/${slug}` : "/docs");

// A heading's id, for the "On this page" links.
export const headingId = (text: string) =>
  text
    .replace(/[`*]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
