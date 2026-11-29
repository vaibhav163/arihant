import { useEffect } from "react";
import { Link } from "react-router-dom";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectsByCity } from "../data/projects.js";
import { track } from "../lib/tracking.js";

const TIMELINE = [
  ["1996", "Arihant Buildcon Pvt. Ltd. is incorporated in Delhi — the company behind the Arihant Group brand, registered at Karkardooma, East Delhi."],
  ["Delivered", "Seven completed projects across Indirapuram and Crossing Republik in Ghaziabad and Greater Noida West — including Arihant Ambar and Arihant Arden."],
  ["Ongoing", "Five projects under way: Arihant One, Arihant Abode and Arihant Seasons in Greater Noida, Arihant Business Center in Noida and Arihant South Winds in Faridabad."],
  ["Today", "A portfolio of 12 named projects across 4 NCR cities, built around the group's motto — “Bond of Quality & Commitment”."],
];

const BY_CITY = [
  ["Greater Noida", "greater-noida", "The largest cluster — Arihant One, Arihant Abode, Arihant Ambar and Arihant Arden in Greater Noida West (Sectors 1 and 10), plus Arihant Seasons in Sector 22D on the Yamuna Expressway."],
  ["Ghaziabad", "ghaziabad", "Five delivered residences — Arihant Harmony, Arihant Paradiso, Arihant Residency and Arihant Altura in Indirapuram, and Arihant Ambience at Crossing Republik on NH-24."],
  ["Noida", "noida", "A single commercial address: Arihant Business Center in Sector 136, on the Noida–Greater Noida Expressway corridor."],
  ["Faridabad", "faridabad", "Arihant South Winds at Surajkund — a residential project near the Aravalli foothills, in the greener southern edge of NCR."],
];

const SOURCES = [
  ["Official Arihant Group website", "https://arihantbuildcon.com"],
  ["UP RERA portal", "https://up-rera.in"],
  ["Haryana RERA portal", "https://haryanarera.gov.in"],
];

export default function About() {
  useEffect(() => {
    track("page_view", { view: "about" });
  }, []);

  return (
    <div className="wrap">
      <Seo title={PAGE_SEO.about.t} description={PAGE_SEO.about.d} path="about" />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">About</span>
      </nav>

      <section className="block" style={{ paddingTop: 18 }} aria-labelledby="about-title">
        <h1 id="about-title" style={{ fontSize: "clamp(2rem,4.5vw,3rem)" }}>
          About Arihant Group
        </h1>
        <p style={{ maxWidth: "75ch" }}>
          Arihant Group is the brand of Arihant Buildcon Pvt. Ltd., a Delhi-based developer
          incorporated in 1996. The group develops residential and commercial projects across Delhi
          NCR under its motto “Bond of Quality &amp; Commitment”. This website covers its NCR
          portfolio — {PROJECTS.length} projects across Greater Noida, Ghaziabad, Noida and Faridabad.
        </p>
        <p style={{ maxWidth: "75ch" }}>
          Every project on this site is listed with the details published on the official Arihant
          Group project pages — configuration, status and RERA registration. The official site
          publishes no prices, so every project here shows “Price on Request”; where it publishes
          no RERA number, the page says so instead of guessing one.
        </p>
      </section>

      <section className="block alt" aria-labelledby="journey-h">
        <h2 className="sec-title" id="journey-h">
          The journey
        </h2>
        <div className="grid">
          {TIMELINE.map(([year, text]) => (
            <article className="card" key={year} style={{ padding: 20 }}>
              <p className="badge" style={{ position: "static" }}>
                {year}
              </p>
              <p style={{ marginTop: 12 }}>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="cities-h">
        <h2 className="sec-title" id="cities-h">
          The NCR portfolio, city by city
        </h2>
        <div style={{ display: "grid", gap: 18 }}>
          {BY_CITY.map(([name, slug, text]) => (
            <article key={slug}>
              <h3>
                {name} — {projectsByCity(slug).length} projects
              </h3>
              <p style={{ maxWidth: "80ch" }}>{text}</p>
              <Link className="sec-link" to={"/projects-in-" + slug}>
                Browse Arihant Group projects in {name} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="block alt" aria-labelledby="cp-h">
        <h2 className="sec-title" id="cp-h">
          About this website
        </h2>
        <p style={{ maxWidth: "75ch" }}>
          This is an <b>authorized channel partner</b> website — it is not the official Arihant
          Group website. We help buyers compare Arihant Group projects in Delhi NCR, get current
          price lists, book site visits and complete bookings with the developer. Enquiries
          go to our desk on {SITE.phoneDisplay}; nothing on this site collects payment.
        </p>
        <h3 style={{ marginTop: 22 }}>Sources we use</h3>
        <ul className="about-points">
          {SOURCES.map(([label, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 18 }}>
          <Link className="btn" to="/contact">
            Talk to the desk
          </Link>{" "}
          <Link className="btn ghost" to="/projects">
            Browse all {PROJECTS.length} projects
          </Link>
        </p>
      </section>
    </div>
  );
}
