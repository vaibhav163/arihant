import { useEffect } from "react";
import { SITE } from "../config.js";

// Per-page SEO — the React equivalent of the static site's setMeta() plus
// the JSON-LD each static page carried in its head. Sets the page title,
// meta description, canonical, Open Graph and Twitter tags, and (optionally)
// a page-specific JSON-LD block (used for the project BreadcrumbList).
function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

export default function Seo({ title, description, path = "", image, jsonLd }) {
  useEffect(() => {
    const baseUrl = SITE.url.replace(/\/+$/, "");
const cleanPath = String(path || "").replace(/^\/+|\/+$/g, "");
const url = `${baseUrl}/${cleanPath}`;
const img = `${baseUrl}/${String(image || SITE.ogImage).replace(/^\/+/, "")}`;
    document.title = title;
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('link[rel="canonical"]', { rel: "canonical", href: url });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: img });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: img });

    let script = null;
    if (jsonLd) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "crumbLd";
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [title, description, path, image, jsonLd]);
  return null;
}

// The per-page SEO values for the main (non-project) pages.
export const PAGE_SEO = {
  home: {
    t: "Arihant Group Projects in Greater Noida, Ghaziabad, Noida & Faridabad | Authorized Channel Partner",
    d: "Explore 12 Arihant Group projects — Arihant One, Arihant Abode, Arihant Seasons, Arihant Ambar, Arihant Arden and more across Greater Noida, Ghaziabad, Noida and Faridabad. Call +91 87997 56026.",
  },
  projects: {
    t: "All Arihant Group Projects — Greater Noida, Ghaziabad, Noida & Faridabad",
    d: "Browse all 12 Arihant Group projects in Delhi NCR: residences and commercial spaces across Greater Noida, Ghaziabad, Noida and Faridabad. Galleries and RERA details. Call +91 87997 56026.",
  },
  about: {
    t: "About Arihant Group | Authorized Channel Partner",
    d: "Arihant Group (Arihant Buildcon Pvt. Ltd.) is a Delhi NCR developer building homes and commercial spaces since 1996. Learn about the NCR portfolio and this authorized channel-partner website.",
  },
  contact: {
    t: "Enquire — Arihant Group Projects | Call +91 87997 56026",
    d: "Enquire about any Arihant Group project: price lists, availability, site visits and booking assistance from the authorized channel partner desk. Call or WhatsApp +91 87997 56026.",
  },
  notfound: {
    t: "Page Not Found (404) | Arihant Group — Authorized Channel Partner",
    d: "The page you requested could not be found. Browse all Arihant Group projects in Greater Noida, Ghaziabad, Noida and Faridabad instead.",
  },
};
