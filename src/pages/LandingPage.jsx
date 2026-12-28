import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AhEnquiry,
  AhFaqs,
  AhFeatureStrip,
  AhProjectCard,
  AhCtaBand,
  AnchorBtn,
  Crumbs,
  Eyebrow,
  PageHero,
  configLabel,
  locLine,
  scrollToId,
} from "../components/AhShared.jsx";
import Seo from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { LANDINGS, landingAlternatives, landingMatches } from "../data/landingPages.js";
import { PROJECTS, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";

// SEO landing page (2/3/4/5 BHK, Residential, Commercial) in the same
// maroon structure as CityPage: hero, feature strip, Why + Popular
// Searches, project grid with status tabs, price table (On Request
// clickable), other categories, FAQ, enquiry form with project
// dropdown, CTA band. Matches come only from recorded project data;
// a zero-match category (5 BHK) says so plainly and shows the closest
// real alternatives instead of inventing inventory.

function rich(text) { return String(text).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((p, i) => { if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>; const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/); if (m) return <Link key={i} to={m[2]}>{m[1]}</Link>; return p; }); } export default function LandingPage({ landing }) {
  const list = landingMatches(landing);
  const alternatives = list.length ? [] : landingAlternatives(landing);
  const shown0 = list.length ? list : alternatives;
  const [tab, setTab] = useState("All");
  useEffect(() => {
    setTab("All");
    track("page_view", { view: "landing", landing: landing.slug });
  }, [landing.slug]);

  const ongoing = list.filter((p) => p.status === "Ongoing");
  const completed = list.filter((p) => p.status === "Completed");
  const cities = [...new Set(list.map((p) => p.cityName))];
  const shown = tab === "All" ? list : list.filter((p) => p.status === tab);
  const tabs = [
    ["All", list.length],
    ...(ongoing.length ? [["Ongoing", ongoing.length]] : []),
    ...(completed.length ? [["Completed", completed.length]] : []),
  ];
  const others = LANDINGS.filter((l) => l.slug !== landing.slug);

  const title = landing.seoTitle || (list.length
    ? landing.heading + " (" + list.length + ") — Price on Request | Authorized Channel Partner"
    : landing.heading + " — Current Availability | Authorized Channel Partner");
  const description = landing.seoDescription || (list.length
    ? "Explore " + list.length + " Arihant Group " +
      (list.length === 1 ? landing.label.replace(/s$/, "") : landing.label).toLowerCase() +
      " in " + cities.join(", ") + ": " + list.slice(0, 3).map((p) => p.name).join(", ") +
      (list.length > 3 ? " and more" : "") + ". Price on request. Call +91 87997 56026."
    : "No Arihant Group project currently publishes a " + landing.label.replace(" Flats", "") +
      " configuration. See the closest real alternatives and call +91 87997 56026 for current availability.");

  const faqs = [
    {
      q: "How many Arihant Group " + landing.label.toLowerCase() + " are listed here?",
      a: list.length
        ? "This website lists " + list.length + " matching project" + (list.length === 1 ? "" : "s") +
          ": " + list.map((p) => p.name).join(", ") + ". " +
          (ongoing.length ? ongoing.length + " ongoing" : "None ongoing") +
          (completed.length ? " and " + completed.length + " completed" : "") +
          ". Matches are based on each project's published configuration/type — nothing is added to pad the list."
        : "None right now. Across all " + PROJECTS.length + " Arihant Group projects on this website, published configurations run from 2 BHK to 4 BHK and none records a 5 BHK. The 4 BHK projects on this page are the closest real alternatives.",
    },
    {
      q: "What are the prices of Arihant Group " + landing.label.toLowerCase() + "?",
      a: "Every project here is priced on request — the developer publishes no price list. Send an enquiry or call " +
        SITE.phoneDisplay + " for the current price list and availability" +
        (completed.length ? "; completed-project availability is subject to resale confirmation" : "") + ".",
    },
    {
      q: "Where are these Arihant Group projects located?",
      a: list.length
        ? shown0.map((p) => p.name + " — " + locLine(p)).join("; ") + "."
        : "The closest alternatives are " + alternatives.map((p) => p.name + " — " + locLine(p)).join("; ") + ".",
    },
    {
      q: "Are these projects RERA registered?",
      a: shown0.some((p) => p.rera)
        ? "RERA numbers are shown on the project pages where the developer publishes them (" +
          shown0.filter((p) => p.rera).map((p) => p.name + ": " + p.rera).join("; ") +
          "). Where no number is published, the page says so — always verify on the state RERA portal before booking."
        : "No RERA number is published for these project" + (shown0.length === 1 ? "" : "s") +
          " yet — each project page states this clearly. Always verify registration on the state RERA portal before booking.",
    },
    {
      q: "How do I book a site visit?",
      a: "Use the enquiry form on this page, call " + SITE.phoneDisplay +
        " or WhatsApp our desk. We will confirm a slot and share the exact location pin before your visit.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
          { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
          { "@type": "ListItem", position: 3, name: landing.label, item: SITE.url + "/" + landing.slug },
        ],
      },
      ...(list.length
        ? [{
            "@type": "ItemList",
            name: landing.heading,
            itemListElement: list.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.name + " — " + locLine(p),
              url: SITE.url + "/projects/" + p.slug,
            })),
          }]
        : []),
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

  return (
    <div className="ah-home">
      <Seo title={title} description={description} path={landing.slug} image={landing.img} jsonLd={jsonLd} />
      <div className="ah-wrap">
        <Crumbs trail={[["Home", "/"], ["Projects", "/projects"], [landing.label, null]]} />
      </div>

      <PageHero
        eyebrow={landing.eyebrow}
        title={<>{landing.heading.split(" by ")[0]} <em>by Arihant Group</em></>}
        sub={landing.intro}
        img={landing.img}
        imgAlt={landing.imgAlt}
      >
        <ul className="ahp-hero-stats">
          <li>
            <b>{list.length} project{list.length === 1 ? "" : "s"}</b>
            <span>{list.length ? landing.label : "Currently Listed"}</span>
          </li>
          {ongoing.length > 0 && (
            <li><b>{ongoing.length}</b><span>Ongoing</span></li>
          )}
          {completed.length > 0 && (
            <li><b>{completed.length}</b><span>Completed</span></li>
          )}
          <li><b>On Request</b><span>Every Price</span></li>
        </ul>
        <div className="ahp-hero-ctas">
          <AnchorBtn to="featured">{list.length ? "Explore Projects →" : "See Closest Alternatives →"}</AnchorBtn>
          <AnchorBtn to="enquire" className="ah-btn ghost lg">Get Price Details</AnchorBtn>
          <a className="ah-btn ghost lg" href={"tel:+" + SITE.phoneIntl}
            onClick={() => track("call_click", { landing: landing.slug })}>
            ☎ {SITE.phoneDisplay}
          </a>
        </div>
      </PageHero>

      <AhFeatureStrip
        items={[
          [list.length + " Matching Project" + (list.length === 1 ? "" : "s"),
            list.length ? cities.join(" · ") : "Closest alternatives below"],
          ["Price on Request", "Current price list from the desk"],
          ["Authorized Channel Partner", "Official details, honest advice"],
          ["Site Visit Assistance", "Book a visit for any project"],
        ]}
      />

      <section className="ah-section ahp-sec" id="why" aria-labelledby="ahp-landing-why-h">
        <div className="ah-wrap">
          <div className="ahp-two-col">
            <div>
              <Eyebrow left>WHY THIS CATEGORY</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-landing-why-h">
                {landing.label} <em>explained</em>
              </h2>
              <div className="ahp-prose">
                <p>{rich(landing.why)}</p>
                <p>
                  This is an authorized channel-partner website, not the official Arihant Group
                  website. Prices are shared on request and RERA numbers are shown only where the
                  developer publishes them — verify registration on the state RERA portal before
                  booking.
                </p>
              </div>
            </div>
            <div>
              <h3 className="ah-faq-h">Popular Searches</h3>
              <div className="ahp-pills">
                {others.map((l) => (
                  <Link key={l.slug} className="ahp-chip" to={"/" + l.slug}>
                    Arihant {l.label} ({landingMatches(l).length})
                  </Link>
                ))}
                {CITIES.map((c) => (
                  <Link key={c.slug} className="ahp-chip" to={"/projects-in-" + c.slug}>
                    Arihant Projects in {c.name}
                  </Link>
                ))}
                <Link className="ahp-chip" to="/projects">All Arihant Group projects</Link>
              </div>
              <img className="ahp-side-img" src={landing.img} alt={landing.imgAlt}
                loading="lazy" decoding="async" width="800" height="560"
                style={{ marginTop: 28, height: 300 }} />
            </div>
          </div>
        </div>
      </section>

      <section className="ah-section ah-about ahp-sec" id="featured" aria-labelledby="ahp-landing-list-h">
        <div className="ah-wrap">
          <Eyebrow>{list.length ? "MATCHING PROJECTS" : "HONEST ANSWER"}</Eyebrow>
          <h2 className="ah-h2" id="ahp-landing-list-h">
            {list.length ? <>{landing.label} <em>Projects</em></> : <>No {landing.label} <em>right now</em></>}
          </h2>
          <p className="ah-sub" role="status">
            {list.length
              ? list.length + " of " + PROJECTS.length + " projects · " + cities.join(" · ") +
                " · Price on Request" +
                (completed.length ? " · completed-project availability subject to resale confirmation" : "")
              : "0 of " + PROJECTS.length + " projects publish a " + landing.label.replace(" Flats", "") +
                " configuration. The closest real alternatives are below — call or WhatsApp " +
                SITE.phoneDisplay + " for current availability."}
          </p>

          {list.length > 0 && tabs.length > 1 && (
            <div className="ahp-tabs" role="tablist" aria-label="Filter projects by status"
              style={{ justifyContent: "center" }}>
              {tabs.map(([label, count]) => (
                <button key={label} type="button" role="tab"
                  aria-selected={String(tab === label)}
                  className={"ahp-tab-btn" + (tab === label ? " on" : "")}
                  onClick={() => setTab(label)}>
                  {label} ({count})
                </button>
              ))}
            </div>
          )}

          {list.length ? (
            shown.length ? (
              <div className="ah-grid3">
                {shown.map((p, i) => <AhProjectCard key={p.slug} p={p} eager={i < 3} />)}
              </div>
            ) : (
              <div className="ah-empty">
                <h3>No {tab.toLowerCase()} {landing.label.toLowerCase()} right now</h3>
                <p>Try another tab — or ask us what is coming up.</p>
                <button type="button" className="ah-btn ghost" onClick={() => setTab("All")}>
                  Show all matching projects
                </button>
              </div>
            )
          ) : (
            <>
              <div className="ah-empty">
                <h3>No {landing.label} in the current Arihant Group portfolio</h3>
                <p>
                  Published configurations run from 2 BHK to 4 BHK. Talk to our desk about the
                  largest available homes — or anything newly announced.
                </p>
                <p>
                  <a className="ah-btn" href={"tel:+" + SITE.phoneIntl}
                    onClick={() => track("call_click", { landing: landing.slug })}>
                    ☎ Call {SITE.phoneDisplay}
                  </a>{" "}
                  <a className="ah-btn ghost"
                    href={waLink("Hi, I'm looking for a " + landing.label.replace(" Flats", "") +
                      " flat by Arihant Group. Please share the closest available options.")}
                    target="_blank" rel="noopener"
                    onClick={() => track("whatsapp_click", { landing: landing.slug })}>
                    WhatsApp Us
                  </a>
                </p>
              </div>
              <h3 className="ah-faq-h" style={{ textAlign: "center", marginTop: 36 }}>
                Closest alternatives — 4 BHK projects
              </h3>
              <div className="ah-grid3">
                {alternatives.map((p, i) => <AhProjectCard key={p.slug} p={p} eager={i < 3} />)}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="ah-section ahp-sec" id="price-list" aria-labelledby="ahp-landing-price-h">
        <div className="ah-wrap">
          <Eyebrow>PRICE LIST</Eyebrow>
          <h2 className="ah-h2" id="ahp-landing-price-h">
            {landing.label} <em>Prices</em>
          </h2>
          <p className="ah-sub">
            The developer publishes no price list, so every project is priced on request. Tap a
            price to enquire.
          </p>
          <div className="ahp-table-wrap">
            <table className="ahp-table">
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Location</th>
                  <th scope="col">Configuration</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {shown0.map((p) => (
                  <tr key={p.slug}>
                    <td>
                      <Link to={"/projects/" + p.slug}
                        style={{ color: "var(--ah-maroon)", fontWeight: 800, textDecoration: "none" }}>
                        {p.name}
                      </Link>
                    </td>
                    <td>{locLine(p)}</td>
                    <td>{configLabel(p)}</td>
                    <td>
                      <a className="ahp-on-req" href="#enquire"
                        onClick={(e) => { e.preventDefault(); scrollToId("enquire"); }}>
                        On Request →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!list.length && (
            <p className="ah-sub" style={{ marginTop: 16 }}>
              Table shows the closest 4 BHK alternatives — no 5 BHK project is listed.
            </p>
          )}
        </div>
      </section>

      <section className="ah-section ah-about" aria-labelledby="other-categories">
        <div className="ah-wrap">
          <Eyebrow>EXPLORE MORE</Eyebrow>
          <h2 className="ah-h2" id="other-categories">Other <em>Categories</em></h2>
          <p className="ah-sub">Browse Arihant Group projects by configuration and type.</p>
          <div className="ah-grid3">
            {others.map((l) => (
              <article className="ah-loc-card" key={l.slug}>
                <img src={l.img} alt={l.imgAlt} loading="lazy" decoding="async" width="640" height="360" />
                <div>
                  <h3>{l.label}</h3>
                  <p>
                    {landingMatches(l).length} project{landingMatches(l).length === 1 ? "" : "s"} ·
                    Price on Request
                  </p>
                  <Link className="ah-btn" to={"/" + l.slug}>Explore {l.label} →</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ah-section ahp-sec" id="faq" aria-labelledby="ahp-landing-faq-h">
        <div className="ah-wrap">
          <Eyebrow>GOOD TO KNOW</Eyebrow>
          <h2 className="ah-h2" id="ahp-landing-faq-h">{landing.label} <em>FAQs</em></h2>
          <AhFaqs faqs={faqs} />
        </div>
      </section>

      <AhEnquiry
        heading={<>Enquire About <em>{landing.label}</em></>}
        sub={"Price list, availability and a site visit for Arihant Group " +
          landing.label.toLowerCase() + " — straight from the authorized channel partner desk."}
        defaultProject={shown0[0] ? shown0[0].slug : ""}
        source={landing.label + " landing page enquiry"}
        img={landing.img}
        imgAlt={landing.imgAlt}
      />

      <AhCtaBand
        title={"Looking for " + landing.label.toLowerCase() + " by Arihant Group?"}
        sub="Get personalised project options, price details and site visit assistance from the authorized channel partner desk."
        btnLabel="Request a Call Back →"
        to="enquire"
      />
    </div>
  );
}
