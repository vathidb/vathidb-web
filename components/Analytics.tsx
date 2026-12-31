import Script from "next/script";
import { consentKey, grantedEvent } from "@/lib/consent";
import { site } from "@/lib/site";

// Tag Manager sets every consent to denied first; a stored yes is replayed right after it.
const start = `window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
window.gtag = gtag;
dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
try {
  if (localStorage.getItem(${JSON.stringify(consentKey)}) === "granted") {
    gtag("consent", "update", { analytics_storage: "granted" });
    dataLayer.push({ event: ${JSON.stringify(grantedEvent)} });
  }
} catch {}
const tag = document.createElement("script");
tag.async = true;
tag.src = "https://www.googletagmanager.com/gtm.js?id=${site.tagManager}";
document.head.append(tag);`;

export function Analytics() {
  return (
    <Script id="tag-manager" strategy="afterInteractive">
      {start}
    </Script>
  );
}
