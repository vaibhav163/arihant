// SITE config — the ONLY file you need to edit for contact details,
// form keys and tracking IDs. Everything else reads from here.
export const SITE = {
  // PLACEHOLDER DOMAIN — the real domain is not fixed yet. Change this one
  // line (and rebuild / re-run tools/gen-data.mjs for sitemap + canonicals)
  // when the domain is decided.
  url: "https://www.arihantprojectsales.com/",
  name: "Arihant Group — Authorized Channel Partner",
  builder: "Arihant Group",
  phoneDisplay: "+91 87997 56026",
  phoneIntl: "918799756026",
  whatsapp: "918799756026",
  // EmailJS keys — the shared account used across the channel partner
  // sites (publicKey / serviceId / templateId).
  emailjs: {
    publicKey: "xLfYDZXLlR6IeQ-C6",
    serviceId: "service_fkmfynb",
    templateId: "template_bdjcyq6",
  },
  formEndpoint: "",
  // Conversion tracking — paste your real IDs to activate (trackers only
  // load after the visitor consents; events always queue to dataLayer).
  gaId: "", // e.g. "G-XXXXXXXXXX"
  googleAdsId: "", // e.g. "AW-XXXXXXXXX"
  metaPixelId: "", // e.g. "000000000000000"
  logo: "/assets/arihant-logo.png",
  ogImage: "/assets/og-image.jpg",
  heroImage: "/images/home/slider-1.webp",
};

export const CITIES = [
  { slug: "greater-noida", name: "Greater Noida", img: "/images/city/projects-in-greater-noida.webp" },
  { slug: "ghaziabad", name: "Ghaziabad", img: "/images/city/projects-in-ghaziabad.webp" },
  { slug: "noida", name: "Noida", img: "/images/city/projects-in-noida.webp" },
  { slug: "faridabad", name: "Faridabad", img: "/images/city/projects-in-faridabad.webp" },
];

export default SITE;
