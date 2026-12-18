import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AhEnquiry,
  AhFeatureStrip,
  AhStatsStrip,
  AnchorBtn,
  Crumbs,
  Eyebrow,
  PageHero,
} from "../components/AhShared.jsx";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, projectsByCity, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";

// Eldeco About structure in Arihant maroon style: hero, Journey,
// Numbers band, values cards, Explore by Location with counts,
// Advisory support, Get in Touch form + About This Website disclaimer.
// Numbers are only what this site can stand behind: since 1996,
// projects listed here, cities covered — no invented group totals.

const JOURNEY = [
  ["1996", "The Beginning", "Arihant Buildcon Pvt. Ltd. is incorporated in Delhi — the company behind the Arihant Group brand, registered at Karkardooma, East Delhi."],
  ["Delivered", "Completed Communities", "Seven completed projects across Indirapuram and Crossing Republik in Ghaziabad and Greater Noida West — including Arihant Ambar and Arihant Arden."],
  ["Ongoing", "Under Development", "Five projects under way: Arihant One, Arihant Abode and Arihant Seasons in Greater Noida, Arihant Business Center in Noida and Arihant South Winds in Faridabad."],
  ["Today", "The NCR Portfolio", "A portfolio of 12 named projects across 4 NCR cities, built around the group's motto — “Bond of Quality & Commitment”."],
];

const VALUES = [
  ["Quality & Commitment", "The group's own motto — “Bond of Quality & Commitment” — runs through its residential and commercial developments across Delhi NCR."],
  ["Thoughtful Locations", "Projects in established and growing NCR neighbourhoods: Greater Noida West, Yamuna Expressway, Indirapuram, Crossing Republik, Noida and Surajkund."],
  ["Homes for Every Stage", "From 2 BHK family homes to 4 BHK residences and commercial spaces — ongoing launches alongside delivered, ready communities."],
];

const BY_CITY = [
  ["Greater Noida", "greater-noida", "The largest cluster — Arihant One, Arihant Abode, Arihant Ambar and Arihant Arden in Greater Noida West (Sectors 1 and 10), plus Arihant Seasons in Sector 22D on the Yamuna Expressway."],
  ["Ghaziabad", "ghaziabad", "Five delivered residences — Arihant Harmony, Arihant Paradiso, Arihant Residency and Arihant Altura in Indirapuram, and Arihant Ambience at Crossing Republik on NH-24."],
  ["Noida", "noida", "A single commercial address: Arihant Business Center in Sector 136, on the Noida–Greater Noida Expressway corridor."],
  ["Faridabad", "faridabad", "Arihant South Winds at Surajkund — a residential project near the Aravalli foothills, in the greener southern edge of NCR."],
];

const ADVISORY = [
  ["Compare Projects Honestly", "Side-by-side help across all 12 projects — configuration, status and location, without pressure."],
  ["Current Price Lists", "Every price is on request; our desk shares the latest list and availability for your shortlist."],
  ["RERA Guidance", "We show RERA numbers only where published and point you to the state portal to verify before booking."],
  ["Site Visit Planning", "Pick a date and we confirm the slot, share the location pin and keep details ready for your visit."],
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

  const ongoing = PROJECTS.filter((p) => p.status === "Ongoing").length;
  const completed = PROJECTS.filter((p) => p.status === "Completed").length;

  return (
    <div className="ah-home">
      <Seo title={PAGE_SEO.about.t} description={PAGE_SEO.about.d} path="about" />
      <div className="ah-wrap">
        <Crumbs trail={[["Home", "/"], ["About", null]]} />
      </div>

      {/* ---------- Hero ---------- */}
      <PageHero
        eyebrow="ABOUT ARIHANT GROUP"
        title={
          <>
            Arihant Group — <em>Building Better Communities</em>
          </>
        }
        sub="Arihant Group is the brand of Arihant Buildcon Pvt. Ltd., a Delhi-based developer incorporated in 1996. The group develops residential and commercial projects across Delhi NCR under its motto “Bond of Quality & Commitment”."
        img="/images/home-new/about.webp"
        imgAlt="Arihant Group residences in Delhi NCR"
      >
        <div className="ahp-hero-ctas">
          <Link className="ah-btn lg" to="/projects">
            Explore Projects →
          </Link>
          <AnchorBtn to="advisory" className="ah-btn ghost lg">Know About Our Advisory</AnchorBtn>
        </div>
      </PageHero>

      <AhStatsStrip
        items={[
          ["Since 1996", "Arihant Buildcon Pvt. Ltd."],
          [String(PROJECTS.length), "Projects Listed Here"],
          [String(CITIES.length), "NCR Cities Covered"],
          [ongoing + " Ongoing · " + completed + " Completed", "Current Portfolio"],
        ]}
      />
      <AhFeatureStrip
        items={[
          ["Authorized Channel Partner", "This website is run by the channel partner desk"],
          ["Official Project Details", "Configuration, status and RERA as published"],
          ["Price on Request", "No invented prices, ever"],
          ["Verify Before Booking", "State RERA portal links on every project"],
        ]}
      />

      {/* ---------- Journey ---------- */}
      <section className="ah-section ahp-sec" id="journey" aria-labelledby="journey-h">
        <div className="ah-wrap">
          <Eyebrow>THE JOURNEY</Eyebrow>
          <h2 className="ah-h2" id="journey-h">
            Built on <em>Quality &amp; Commitment</em>
          </h2>
          <p className="ah-sub">
            This website covers the group's NCR portfolio — {PROJECTS.length} projects across
            Greater Noida, Ghaziabad, Noida and Faridabad, listed with the details published on
            the official Arihant Group project pages.
          </p>
          <div className="ahp-timeline">
            {JOURNEY.map(([year, heading, text]) => (
              <article key={year}>
                <span className="ah-badge">{year}</span>
                <h3 style={{ fontSize: "1.3rem", margin: "0 0 8px" }}>{heading}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Values ---------- */}
      <section className="ah-section ah-about" aria-labelledby="values-h">
        <div className="ah-wrap">
          <Eyebrow>DESIGN PHILOSOPHY</Eyebrow>
          <h2 className="ah-h2" id="values-h">
            What the Group <em>Stands For</em>
          </h2>
          <div className="ahp-values">
            {VALUES.map(([heading, text]) => (
              <article className="ahp-value-card" key={heading}>
                <span className="ahp-feature-ic" aria-hidden="true">✦</span>
                <h3>{heading}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Explore by location ---------- */}
      <section className="ah-section" aria-labelledby="cities-h">
        <div className="ah-wrap">
          <Eyebrow>EXPLORE BY LOCATION</Eyebrow>
          <h2 className="ah-h2" id="cities-h">
            The NCR Portfolio, <em>City by City</em>
          </h2>
          <div className="ahp-city-rows">
            {BY_CITY.map(([name, slug, text]) => {
              const meta = CITIES.find((c) => c.slug === slug);
              const count = projectsByCity(slug).length;
              return (
                <article className="ahp-city-row" key={slug}>
                  <img
                    src={meta ? meta.img : "/images/home-new/about.webp"}
                    alt={"Arihant Group projects in " + name}
                    loading="lazy"
                    decoding="async"
                    width="760"
                    height="460"
                  />
                  <div>
                    <h3>
                      {name} — {count} project{count === 1 ? "" : "s"}
                    </h3>
                    <p>{text}</p>
                    <Link className="ah-btn" to={"/projects-in-" + slug}>
                      Explore Projects in {name} →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Advisory support ---------- */}
      <section className="ah-section ah-about ahp-sec" id="advisory" aria-labelledby="advisory-h">
        <div className="ah-wrap">
          <Eyebrow left>ADVISORY SUPPORT</Eyebrow>
          <h2 className="ah-h2 left" id="advisory-h">
            How Our Desk <em>Helps You</em>
          </h2>
          <div className="ahp-prose">
            <p>
              This is an <b>authorized channel partner</b> website — it is not the official
              Arihant Group website. We help buyers compare Arihant Group projects in Delhi NCR,
              get current price lists, book site visits and complete bookings with the developer.
              Enquiries go to our desk on {SITE.phoneDisplay}; nothing on this site collects
              payment.
            </p>
          </div>
          <div className="ahp-advisory">
            {ADVISORY.map(([heading, text]) => (
              <article className="ahp-value-card" key={heading}>
                <h3>{heading}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="ahp-hero-ctas">
            <AnchorBtn to="enquire">Speak With an Advisor →</AnchorBtn>
            <a
              className="ah-btn ghost lg"
              href={waLink("Hi, I want advice on Arihant Group projects. Please help me shortlist.")}
              target="_blank"
              rel="noopener"
              onClick={() => track("whatsapp_click")}
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Get in touch + disclaimer ---------- */}
      <AhEnquiry
        heading={
          <>
            Get in <em>Touch</em>
          </>
        }
        sub="Ask the channel partner desk for price lists, availability and a site visit for any Arihant Group project."
        source="about page enquiry"
      >
        <div className="ahp-disclaimer-card">
          <h3>About This Website</h3>
          <p>
            This website is owned and operated by an authorized channel partner of Arihant Group
            (Arihant Buildcon Pvt. Ltd.) and is not the official website of Arihant Group.
            Project names, images and details are shown for information only; please verify the
            latest information, availability and RERA registration on the official project pages
            or the developer's official website before booking.
          </p>
          <p>
            Sources we use:{" "}
            {SOURCES.map(([label, href], i) => (
              <span key={href}>
                {i > 0 ? " · " : ""}
                <a href={href} target="_blank" rel="noopener">{label}</a>
              </span>
            ))}
            . Prices are shared on request and RERA registration should always be verified on the
            state portal before booking.
          </p>
        </div>
      </AhEnquiry>
    </div>
  );
}
