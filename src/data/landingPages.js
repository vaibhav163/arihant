import { PROJECTS } from "./projects.js";

// SEO landing pages (2/3/4/5 BHK, Residential, Commercial).
// Matches are derived ONLY from recorded project data:
//  - BHK pages: the numbers recorded in each project's `config`
//    (e.g. "2, 3 & 4 BHK"); a blank config matches no BHK page.
//  - Type pages: each project's recorded `type`.
// No project, price, size or RERA number is invented here; a category
// with no recorded match (currently 5 BHK) renders an honest
// zero-match page with the closest real alternatives.

export function bhkNumbers(p) {
  if (!p.config) return [];
  return [...new Set((p.config.match(/\d+/g) || []).map(Number))];
}

export const LANDINGS = [
  {
    slug: "2-bhk-flats",
    kind: "bhk",
    bhk: 2,
    label: "2 BHK Flats",
    heading: "2 BHK Flats in Greater Noida", seoTitle: "2 BHK Flats in Greater Noida West & Ghaziabad | Arihant Project Sales", seoDescription: "Buy 2 BHK flats in Greater Noida West & Ghaziabad. Compare Arihant Group projects, request latest prices, check floor plans, resale availability and book a site visit.",
    eyebrow: "ARIHANT GROUP · 2 BHK HOMES",
    img: "/images/projects/arihant-abode/hero.webp",
    imgAlt: "Arihant Abode, Sector 10, Greater Noida West — 2 & 3 BHK homes",
    intro:
      "Compact, practical 2 BHK flats in Greater Noida West and 2 BHK flats in Ghaziabad (Indirapuram and Crossing Republik) from the Arihant Group portfolio — ongoing and completed projects, every 2 BHK flat price on request.",
    why: "**2 BHK flats** in **Greater Noida West** and **Ghaziabad** suit first-time buyers, small families and investors who want an **Arihant Group** address in Delhi NCR without paying for rooms they do not need. The projects below are the ones whose published configuration includes a 2 BHK — check each project page for its location, status and RERA details, compare **floor plans**, then ask our desk for the current **price** list, **resale flats** availability and to [book a site visit](/contact). Need more space? See [3 BHK flats](/3-bhk-flats), or browse [projects in Greater Noida](/projects-in-greater-noida) and [projects in Ghaziabad](/projects-in-ghaziabad).",
  },
  {
    slug: "3-bhk-flats",
    kind: "bhk",
    bhk: 3,
    label: "3 BHK Flats",
    heading: "3 BHK flats by Arihant Group",
    eyebrow: "ARIHANT GROUP · 3 BHK HOMES",
    img: "/images/projects/arihant-seasons/hero.webp",
    imgAlt: "Arihant Seasons, Sector 22D, Yamuna Expressway — 3 & 4 BHK homes",
    intro:
      "The widest choice in the portfolio: 3 BHK homes from Arihant Group across Greater Noida, the Yamuna Expressway, Ghaziabad and Faridabad — ongoing and completed, every price on request.",
    why: "A 3 BHK is the family workhorse — room for parents, children or a work-from-home corner without stepping up to a 4 BHK budget. The projects below are the ones whose published configuration includes a 3 BHK, from the new Arihant Seasons on the Yamuna Expressway to completed Indirapuram residences. Ask our desk for current prices, floor plans and availability.",
  },
  {
    slug: "4-bhk-flats",
    kind: "bhk",
    bhk: 4,
    label: "4 BHK Flats",
    heading: "4 BHK flats by Arihant Group",
    eyebrow: "ARIHANT GROUP · 4 BHK HOMES",
    img: "/images/projects/arihant-one/hero.webp",
    imgAlt: "Arihant One, Sector 1, Greater Noida West — 3 & 4 BHK homes",
    intro:
      "Spacious 4 BHK residences by Arihant Group in Greater Noida West, on the Yamuna Expressway and at Surajkund, Faridabad — every price on request.",
    why: "A 4 BHK gives a growing or joint family genuine breathing room — a guest room, a study, or space for parents, all under one roof. The projects below are the ones whose published configuration includes a 4 BHK. Completed-project availability is subject to resale confirmation; our desk will confirm what is actually available before you visit.",
  },
  {
    slug: "5-bhk-flats",
    kind: "bhk",
    bhk: 5,
    label: "5 BHK Flats",
    heading: "5 BHK flats by Arihant Group",
    eyebrow: "ARIHANT GROUP · 5 BHK HOMES",
    img: "/images/projects/arihant-south-winds/hero.webp",
    imgAlt: "Arihant South Winds, Surajkund, Faridabad — 3 & 4 BHK homes",
    intro:
      "No Arihant Group project on this website currently publishes a 5 BHK configuration. The largest homes in the portfolio are 4 BHK residences — shown below as the closest real alternatives.",
    why: "We would rather tell you plainly than list a 5 BHK that does not exist: across all 12 projects on this website, published configurations run from 2 BHK to 4 BHK, and none records a 5 BHK. If a larger home is what you need, the 4 BHK projects below are the closest Arihant Group options — call or WhatsApp our desk and we will tell you honestly what is available, including anything newly announced.",
  },
  {
    slug: "residential-projects",
    kind: "type",
    type: "Residential",
    label: "Residential Projects",
    heading: "Residential projects by Arihant Group",
    eyebrow: "ARIHANT GROUP · RESIDENTIAL",
    img: "/images/projects/arihant-arden/hero.webp",
    imgAlt: "Arihant Arden, Sector 1, Greater Noida West — residential project",
    intro:
      "Every residential project by Arihant Group on this website — 2, 3 and 4 BHK homes across Greater Noida, Ghaziabad and Faridabad, ongoing and completed, every price on request.",
    why: "Arihant Group's NCR portfolio is mostly homes: Greater Noida West and Yamuna Expressway projects for buyers who want a newer corridor, completed Indirapuram and Crossing Republik residences for buyers who want an established neighbourhood, and Arihant South Winds at Surajkund for a greener edge of NCR. One project (Arihant Altura) publishes no configuration, so it appears here but on no BHK page. Tell our desk your commute and budget and we will shortlist honestly.",
  },
  {
    slug: "commercial-projects",
    kind: "type",
    type: "Commercial",
    label: "Commercial Projects",
    heading: "Commercial projects by Arihant Group",
    eyebrow: "ARIHANT GROUP · COMMERCIAL",
    img: "/images/projects/arihant-business-center/hero.webp",
    imgAlt: "Arihant Business Center, Sector 136, Noida — commercial project",
    intro:
      "Commercial space by Arihant Group in Noida — the Arihant Business Center in Sector 136, on the Noida–Greater Noida Expressway corridor. Price on request.",
    why: "There is exactly one commercial project in the Arihant Group portfolio on this website: Arihant Business Center, Sector 136, Noida. We list it on its own rather than padding this page with residential projects. For unit sizes, pricing and availability — none of which the developer publishes — enquire below or call our desk.",
  },
];

export function landingBySlug(slug) {
  return LANDINGS.find((l) => l.slug === slug) || null;
}

export function landingMatches(landing) {
  if (landing.kind === "bhk") {
    return PROJECTS.filter((p) => bhkNumbers(p).includes(landing.bhk));
  }
  return PROJECTS.filter((p) => p.type === landing.type);
}

// Closest real alternatives for a zero-match page (5 BHK -> 4 BHK homes).
export function landingAlternatives(landing) {
  if (landing.kind === "bhk" && landing.bhk > 2) {
    return PROJECTS.filter((p) => bhkNumbers(p).includes(landing.bhk - 1));
  }
  return PROJECTS.slice(0, 3);
}
