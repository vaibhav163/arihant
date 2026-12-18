import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AhFaqs,
  AhLeadCard,
  AhProjectCard,
  AhStatsStrip,
  AnchorBtn,
  Crumbs,
  Eyebrow,
  badgeFor,
  configLabel,
  locLine,
  reraPortal,
  reraShort,
  scrollToId,
} from "../components/AhShared.jsx";
import Seo from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, relatedProjects, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";

// Eldeco-structure project template (Arihant maroon style) for all 12
// projects: hero, stats strip, sticky subnav, Overview + glance + RERA
// + sticky enquiry form, Highlights, Amenities, Floor Plan tabs, Price
// table, Location, Gallery tabs, FAQ + Still Have Questions, Similar
// projects, Book Site Visit form with date. Only facts from
// src/data/projects.js: prices On Request, RERA exact only where
// verified, amenities/plans/distances never invented — honest
// request/enquire panels instead.

const CITY_REGION = { noida: "Uttar Pradesh", "greater-noida": "Uttar Pradesh", ghaziabad: "Uttar Pradesh", faridabad: "Haryana" };

function configRows(p) {
  if (!p.config) return [p.type === "Commercial" ? "Commercial spaces" : "Residences"];
  return p.config
    .replace(/BHK/i, "")
    .split(/[,&]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((n) => n + " BHK");
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = projectBySlug(slug);
  const [planTab, setPlanTab] = useState(0);
  const [galleryTab, setGalleryTab] = useState(0);
  useEffect(() => {
    setPlanTab(0);
    setGalleryTab(0);
    if (p) {
      track("page_view", { view: "project", project: p.slug });
      track("view_project", { project: p.slug, city: p.city });
    }
  }, [p]);
  if (!p) return <NotFound />;

  const loc = locLine(p);
  const gallery = [p.hero, ...(p.gallery || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const related = relatedProjects(p, 3);
  const [badgeLabel, badgeCls] = badgeFor(p);
  const portal = reraPortal(p);
  const completed = p.status === "Completed";
  const rows = configRows(p);

  const faqs = [];
  faqs.push({
    q: "Where is " + p.name + " located?",
    a: p.name + " is located at " + loc + "." + (p.locationAdvantages[0] ? " " + p.locationAdvantages[0] + "." : ""),
  });
  if (p.config)
    faqs.push({
      q: "What configurations does " + p.name + " offer?",
      a: p.name + " offers " + p.config + ". Floor plans and sizes are shared on enquiry — see the floor plan section on this page or ask our desk for the full configuration sheet.",
    });
  faqs.push({
    q: "What is the price of " + p.name + "?",
    a: p.name + " is priced on request — the developer publishes no price list for this project. Call " + SITE.phoneDisplay + " or send an enquiry for the current price list and availability.",
  });
  faqs.push({
    q: "Is " + p.name + " RERA registered?",
    a: p.rera
      ? "Yes — the project RERA number published for " + p.name + " is " + p.rera + ". Please verify the current registration on the state RERA portal before booking."
      : p.reraNote
        ? "No RERA number has been published for " + p.name + " yet — the project page states: " + p.reraNote + " Please verify registration status on the state RERA portal before booking."
        : p.name + " has no published RERA number yet. Please verify registration status on the state RERA portal before booking.",
  });
  faqs.push({
    q: "What is the current status of " + p.name + "?",
    a: completed
      ? p.name + " is a completed, delivered project in the official Arihant Group portfolio. Availability is subject to resale confirmation — enquire with our desk for current options before planning a visit."
      : p.name + " is listed as an ongoing project on the official Arihant Group website. Enquire with our desk for the latest construction status, availability and site-visit options.",
  });
  faqs.push({
    q: "How can I book a site visit for " + p.name + "?",
    a: "Use the Book Your Site Visit form on this page, call " + SITE.phoneDisplay + " or WhatsApp our desk. We will confirm a slot" + (completed ? " subject to resale availability" : "") + " and share the exact location pin before your visit.",
  });

  const anchors = [
    ["overview", "Overview"],
    ["highlights", "Highlights"],
    ["amenities", "Amenities"],
    ["floor-plan", "Floor Plan"],
    ["price-list", "Price"],
    ["location", "Location"],
    ["gallery", "Gallery"],
    ["faq", "FAQs"],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
          { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
          { "@type": "ListItem", position: 3, name: "Arihant Projects in " + p.cityName, item: SITE.url + "/projects-in-" + p.city },
          { "@type": "ListItem", position: 4, name: p.name, item: SITE.url + "/projects/" + p.slug },
        ],
      },
      {
        "@type": "Product",
        name: p.name,
        description: p.metaDesc,
        image: gallery.map((g) => SITE.url + g),
        brand: { "@type": "Organization", name: "Arihant Group" },
        category: p.type,
        ...(p.rera ? { identifier: p.rera } : {}),
      },
      {
        "@type": "Residence",
        name: p.name,
        description: p.metaDesc,
        address: { "@type": "PostalAddress", streetAddress: p.location || undefined, addressLocality: p.cityName, addressRegion: CITY_REGION[p.city] || "Uttar Pradesh", addressCountry: "IN" },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  const title = p.metaTitle || p.name + " — " + loc + " | Arihant Group";
  const glance = [
    ["Location", loc, false],
    ["Configuration", p.config || "Available on enquiry", false],
    ["Project Type", p.type, false],
    ["Status", completed ? "Completed / Delivered" : p.status, false],
    ["Price", "On Request", true],
    ["RERA", reraShort(p), !!p.rera],
  ];

  return (
    <div className="ah-home">
      <Seo title={title} description={p.metaDesc} path={"projects/" + p.slug} image={p.hero || undefined} jsonLd={jsonLd} />

      <div className="ah-wrap">
        <Crumbs
          trail={[
            ["Home", "/"],
            ["Projects", "/projects"],
            [p.cityName, "/projects-in-" + p.city],
            [p.name, null],
          ]}
        />
      </div>

      {/* ---------- Hero ---------- */}
      <section className="ah-hero ahp-detail-hero">
        <div className="ah-wrap">
          <div className="ahp-hero-in">
            <div className="ahp-hero-text">
              <p className="ah-hero-eyebrow">ARIHANT GROUP · {p.cityName.toUpperCase()}</p>
              <span className={"ah-badge " + badgeCls} style={{ position: "static", display: "inline-block", marginBottom: 14 }}>
                {badgeLabel}
              </span>
              <h1>{p.name}</h1>
              <p className="ah-featured-loc">⌖ {loc}</p>
              <p className="ah-featured-config">{configLabel(p)}</p>
              <span className="ah-ribbon">Price on Request</span>
              <p className="ah-rera">
                {p.rera ? (
                  <>RERA: {p.rera}</>
                ) : (
                  <>
                    RERA: Coming Soon — verify on the{" "}
                    <a href={portal.url} target="_blank" rel="noopener">
                      {portal.name}
                    </a>
                  </>
                )}
              </p>
              {completed && (
                <p className="ah-rera">
                  Completed project — availability is subject to resale confirmation.
                </p>
              )}
              <div className="ahp-hero-ctas">
                <AnchorBtn to="overview">Explore Project →</AnchorBtn>
                <AnchorBtn to="price-list" className="ah-btn ghost lg">Get Price Details</AnchorBtn>
                <a
                  className="ah-btn ghost lg"
                  href={"tel:+" + SITE.phoneIntl}
                  onClick={() => track("call_click", { project: p.slug })}
                >
                  ☎ {SITE.phoneDisplay}
                </a>
              </div>
            </div>
            <figure className="ah-hero-img ahp-hero-img">
              <img src={p.hero} alt={p.name + " — " + loc} fetchPriority="high" width="900" height="560" />
              <figcaption>{p.name} — official project image</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ---------- Stats strip ---------- */}
      <AhStatsStrip
        items={[
          [p.config || "On Enquiry", "Configuration"],
          [completed ? "Completed" : p.status, "Project Status"],
          [p.cityName, "City"],
          ["On Request", "Price"],
        ]}
      />

      {/* ---------- Sticky subnav ---------- */}
      <div className="ahp-anchor-nav">
        <div className="ah-wrap ahp-anchor-in">
          <nav aria-label="On this page" style={{ display: "contents" }}>
            {anchors.map(([id, label]) => (
              <a
                key={id}
                href={"#" + id}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(id);
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <a
            className="ahp-anchor-call"
            href={"tel:+" + SITE.phoneIntl}
            onClick={() => track("call_click", { project: p.slug })}
          >
            ☎ {SITE.phoneDisplay}
          </a>
        </div>
      </div>

      {/* ---------- Overview + glance + RERA + sticky form ---------- */}
      <section className="ah-section ahp-sec" id="overview" aria-labelledby="ahp-overview-h">
        <div className="ah-wrap">
          <div className="ahp-split">
            <div>
              <Eyebrow left>PROJECT OVERVIEW</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-overview-h">
                About <em>{p.name}</em>
              </h2>
              <div className="ahp-prose">
                <p>{p.overview}</p>
                {completed && (
                  <p>
                    This is a completed, delivered project. Any current availability would be
                    through resale and is subject to confirmation — please enquire with our desk
                    before planning a visit, and verify ownership and registration documents
                    before booking.
                  </p>
                )}
              </div>

              <h3 className="ah-faq-h" style={{ marginTop: 40 }}>{p.name} at a Glance</h3>
              <div className="ahp-glance" style={{ marginTop: 22 }}>
                {glance.map(([label, value, maroon]) => (
                  <div className="ahp-glance-item" key={label}>
                    <span>{label}</span>
                    <b className={maroon ? "ahp-maroon" : undefined}>{value}</b>
                  </div>
                ))}
              </div>

              <div className="ahp-note-card">
                <h3>RERA Registration</h3>
                {p.rera ? (
                  <p>
                    <b>{p.rera}</b> — as published for this project. Please verify the current
                    registration on the{" "}
                    <a href={portal.url} target="_blank" rel="noopener">
                      {portal.name}
                    </a>{" "}
                    before booking.
                  </p>
                ) : (
                  <p>
                    <b>Coming Soon.</b> {p.reraNote || "No RERA number has been published for this project yet."}{" "}
                    Verify the registration on the{" "}
                    <a href={portal.url} target="_blank" rel="noopener">
                      {portal.name}
                    </a>{" "}
                    before booking.
                  </p>
                )}
                {p.sourceUrl && (
                  <p>
                    Official project page:{" "}
                    <a href={p.sourceUrl} target="_blank" rel="noopener">
                      arihantbuildcon.com
                    </a>
                  </p>
                )}
              </div>
            </div>

            <aside className="ahp-sticky" id="enquire" aria-label={"Enquire about " + p.name}>
              <AhLeadCard
                project={p}
                variant="sticky"
                source={p.name + " page enquiry"}
                configOptions={rows}
                heading={"Enquire About " + p.name}
              />
            </aside>
          </div>
        </div>
      </section>

      {/* ---------- Highlights ---------- */}
      <section className="ah-section ah-about ahp-sec" id="highlights" aria-labelledby="ahp-highlights-h">
        <div className="ah-wrap">
          <Eyebrow>WHY THIS PROJECT</Eyebrow>
          <h2 className="ah-h2" id="ahp-highlights-h">
            Project <em>Highlights</em>
          </h2>
          <ul className="ahp-highlights">
            {p.highlights.map((h, i) => (
              <li key={i}>
                <span className="ahp-tick" aria-hidden="true">✦</span>
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Amenities ---------- */}
      <section className="ah-section ahp-sec" id="amenities" aria-labelledby="ahp-amenities-h">
        <div className="ah-wrap">
          <Eyebrow left>AMENITIES</Eyebrow>
          <h2 className="ah-h2 left" id="ahp-amenities-h">
            Amenities at <em>{p.name}</em>
          </h2>
          {p.amenities.length ? (
            <ul className="ahp-highlights">
              {p.amenities.map((a, i) => (
                <li key={i}>
                  <span className="ahp-tick" aria-hidden="true">✦</span>
                  {a}
                </li>
              ))}
            </ul>
          ) : (
            <div className="ahp-request-panel" style={{ marginTop: 34, textAlign: "left" }}>
              <h3>Complete amenity list on enquiry</h3>
              <p style={{ margin: "0 0 20px" }}>
                Amenities and lifestyle facilities vary by project and phase, and the official
                project page is the final reference — so we do not publish an unverified list
                here. Enquire with our desk for the complete amenity, clubhouse and open-space
                details for {p.name}.
              </p>
              <div className="ahp-hero-ctas" style={{ marginTop: 0 }}>
                <AnchorBtn to="enquire" className="ah-btn">Request the Amenity List →</AnchorBtn>
                <a
                  className="ah-btn ghost"
                  href={"tel:+" + SITE.phoneIntl}
                  onClick={() => track("call_click", { project: p.slug })}
                >
                  ☎ {SITE.phoneDisplay}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Floor plan tabs ---------- */}
      <section className="ah-section ah-about ahp-sec" id="floor-plan" aria-labelledby="ahp-plan-h">
        <div className="ah-wrap">
          <Eyebrow>FLOOR PLANS</Eyebrow>
          <h2 className="ah-h2" id="ahp-plan-h">
            {p.name} <em>Floor Plans</em>
          </h2>
          <p className="ah-sub">
            Pick a configuration — the official floor plan and size sheet are shared on enquiry,
            so what you see is exactly what the developer publishes.
          </p>
          <div className="ahp-tabs" role="tablist" aria-label="Floor plan configurations" style={{ justifyContent: "center" }}>
            {rows.map((row, i) => (
              <button
                key={row}
                type="button"
                role="tab"
                aria-selected={String(planTab === i)}
                className={"ahp-tab-btn" + (planTab === i ? " on" : "")}
                onClick={() => setPlanTab(i)}
              >
                {row}
              </button>
            ))}
          </div>
          <div className="ahp-tab-panel" role="tabpanel">
            <div className="ahp-request-panel">
              <h3>{rows[planTab]} floor plan — on request</h3>
              <p>
                The developer does not publish the {rows[planTab]} layout for {p.name} online.
                Request it and our desk will share the official floor plan, carpet area and
                current availability for this configuration.
              </p>
              <AnchorBtn to="enquire" className="ah-btn lg">Request {rows[planTab]} Floor Plan →</AnchorBtn>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Price list ---------- */}
      <section className="ah-section ahp-sec" id="price-list" aria-labelledby="ahp-price-h">
        <div className="ah-wrap">
          <Eyebrow>PRICE LIST</Eyebrow>
          <h2 className="ah-h2" id="ahp-price-h">
            {p.name} <em>Prices</em>
          </h2>
          <p className="ah-sub">
            The developer publishes no price list for this project, so every configuration is
            priced on request. Tap a price to enquire — our desk will share the current list
            {completed ? " and confirm any resale availability" : " and availability"}.
          </p>
          <div className="ahp-table-wrap">
            <table className="ahp-table">
              <thead>
                <tr>
                  <th scope="col">Configuration</th>
                  <th scope="col">Size</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row}>
                    <td>{row}</td>
                    <td>On request</td>
                    <td>
                      <a
                        className="ahp-on-req"
                        href="#enquire"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToId("enquire");
                        }}
                      >
                        On Request →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ah-sub" style={{ fontSize: "1rem" }}>
            Final pricing, payment plans and availability are confirmed by our desk — call{" "}
            {SITE.phoneDisplay}.
            {completed ? " Completed-project availability is subject to resale confirmation." : ""}
          </p>
        </div>
      </section>

      {/* ---------- Location ---------- */}
      <section className="ah-section ah-about ahp-sec" id="location" aria-labelledby="ahp-location-h">
        <div className="ah-wrap">
          <div className="ahp-two-col">
            <div>
              <Eyebrow left>LOCATION</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-location-h">
                {p.location} — <em>{p.cityName}</em>
              </h2>
              <div className="ahp-prose">
                {p.locality && <p>{p.locality}</p>}
                <p>
                  We do not publish unverified distances on this page. Share your daily commute
                  and priorities with our desk and we will walk you through routes and timings
                  for {p.name} honestly.
                </p>
              </div>
              {p.locationAdvantages.length > 0 && (
                <ul className="ahp-highlights" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
                  {p.locationAdvantages.map((l, i) => (
                    <li key={i}>
                      <span className="ahp-tick" aria-hidden="true">✦</span>
                      {l}
                    </li>
                  ))}
                </ul>
              )}
              <div className="ahp-hero-ctas">
                <Link className="ah-btn ghost" to={"/projects-in-" + p.city}>
                  All Arihant projects in {p.cityName} →
                </Link>
                <AnchorBtn to="book-visit" className="ah-btn">Book a Site Visit</AnchorBtn>
              </div>
            </div>
            <img
              className="ahp-side-img"
              src={p.hero}
              alt={p.name + " — " + loc}
              loading="lazy"
              decoding="async"
              width="800"
              height="560"
            />
          </div>
        </div>
      </section>

      {/* ---------- Gallery tabs ---------- */}
      <section className="ah-section ahp-sec" id="gallery" aria-labelledby="ahp-gallery-h">
        <div className="ah-wrap">
          <Eyebrow>GALLERY</Eyebrow>
          <h2 className="ah-h2" id="ahp-gallery-h">
            {p.name} <em>Gallery</em>
          </h2>
          <p className="ah-sub">Official project images published by Arihant Group.</p>
          <figure className="ahp-gallery-main" style={{ margin: "40px 0 0" }}>
            <img
              src={gallery[galleryTab]}
              alt={p.name + ", " + loc + " — gallery image " + (galleryTab + 1)}
              loading="lazy"
              decoding="async"
              width="1200"
              height="700"
            />
            <figcaption>
              {p.name} — {loc} · Image {galleryTab + 1} of {gallery.length}
            </figcaption>
          </figure>
          {gallery.length > 1 && (
            <div className="ahp-gallery-thumbs" role="tablist" aria-label="Gallery images">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={String(galleryTab === i)}
                  aria-label={"Show gallery image " + (i + 1)}
                  className={galleryTab === i ? "on" : ""}
                  onClick={() => setGalleryTab(i)}
                >
                  <img src={src} alt="" loading="lazy" decoding="async" width="260" height="172" />
                </button>
              ))}
            </div>
          )}
          {gallery.length === 1 && (
            <p className="ah-sub" style={{ fontSize: "1rem" }}>
              Only the official project image is published for this completed project — enquire
              for current photographs and a site visit.
            </p>
          )}
        </div>
      </section>

      {/* ---------- FAQs + Still have questions ---------- */}
      <section className="ah-section ah-about ahp-sec" id="faq" aria-labelledby="ahp-faq-h">
        <div className="ah-wrap">
          <div className="ahp-two-col">
            <div>
              <Eyebrow left>GOOD TO KNOW</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-faq-h">
                {p.name} <em>FAQs</em>
              </h2>
              <p className="ah-sub left">
                Location, configuration, price and RERA — answered from the published project
                details.
              </p>
              <AhFaqs faqs={faqs} />
            </div>
            <div>
              <div className="ahp-still-card" style={{ marginTop: 0 }}>
                <h3>Still Have Questions?</h3>
                <p>
                  Talk to the authorized channel partner desk for the current price list,
                  availability{completed ? " (subject to resale confirmation)" : ""} and honest
                  advice on whether {p.name} fits your budget and timeline.
                </p>
                <div className="ahp-hero-ctas" style={{ marginTop: 0 }}>
                  <a
                    className="ah-btn gold"
                    href={"tel:+" + SITE.phoneIntl}
                    onClick={() => track("call_click", { project: p.slug })}
                  >
                    ☎ {SITE.phoneDisplay}
                  </a>
                  <a
                    className="ah-btn light"
                    href={waLink("Hi, I'm interested in " + p.name + " (" + loc + "). Please share details.")}
                    target="_blank"
                    rel="noopener"
                    onClick={() => track("whatsapp_click", { project: p.slug })}
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
              <div className="ahp-note-card">
                <h3>Before you book</h3>
                <p>
                  Verify the RERA registration{p.rera ? " (" + p.rera + ")" : ""} on the{" "}
                  <a href={portal.url} target="_blank" rel="noopener">{portal.name}</a> and confirm
                  the final price and availability with our desk. This is an authorized channel
                  partner website, not the official Arihant Group website.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Similar projects ---------- */}
      {related.length > 0 && (
        <section className="ah-section" aria-labelledby="ahp-related-h">
          <div className="ah-wrap">
            <Eyebrow>KEEP EXPLORING</Eyebrow>
            <h2 className="ah-h2" id="ahp-related-h">
              Similar <em>Projects</em>
            </h2>
            <p className="ah-sub">
              More Arihant Group options
              {related.some((r) => r.city === p.city) ? " in " + p.cityName : ""} to compare
              before you decide.
            </p>
            <div className="ah-grid3">
              {related.map((r) => (
                <AhProjectCard key={r.slug} p={r} />
              ))}
            </div>
            <div className="ahp-hero-ctas" style={{ justifyContent: "center" }}>
              <Link className="ah-btn ghost" to={"/projects-in-" + p.city}>
                All Arihant Group projects in {p.cityName} →
              </Link>
              <Link className="ah-btn" to="/projects">
                Browse all {PROJECTS.length} projects
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Book site visit ---------- */}
      <section className="ah-section ah-about ahp-sec" id="book-visit" aria-labelledby="ahp-book-h">
        <div className="ah-wrap">
          <div className="ahp-book-grid">
            <div>
              <Eyebrow left>SITE VISIT</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-book-h">
                Book Your <em>Site Visit</em>
              </h2>
              <div className="ahp-prose">
                <p>
                  See {p.name} at {loc} in person. Pick a date that suits you and our desk will
                  confirm the slot, share the exact location pin and keep the current price list
                  ready for your visit.
                </p>
                {completed && (
                  <p>
                    This is a completed project, so visits are arranged subject to resale
                    availability confirmation.
                  </p>
                )}
              </div>
              <ul className="ahp-highlights" style={{ gridTemplateColumns: "minmax(0,1fr)", marginTop: 26 }}>
                <li><span className="ahp-tick" aria-hidden="true">✦</span>Current price list and availability on request</li>
                <li><span className="ahp-tick" aria-hidden="true">✦</span>RERA details explained before you book</li>
                <li><span className="ahp-tick" aria-hidden="true">✦</span>No payment collected on this website</li>
              </ul>
            </div>
            <AhLeadCard
              project={p}
              variant="book"
              source={p.name + " site visit"}
              configOptions={rows}
              heading={"Visit " + p.name}
              sub="Choose a preferred date — we will call to confirm your slot."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
