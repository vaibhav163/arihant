import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AhFaqs,
  AhFeatureStrip,
  AhLeadCard,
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
import { projectsByCity } from "../data/projects.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";

// Eldeco area-landing structure in Arihant maroon style: hero, feature
// strip, Why Choose + Popular Searches pills, Featured projects with
// status tabs, Best Locations (other cities), Price table (On Request
// clickable), FAQ + enquiry form, CTA band. City text carried over
// from existing site content; no invented distances or prices.

const WHY_CITY = {
  "greater-noida":
    "The largest cluster — Arihant One, Arihant Abode, Arihant Ambar and Arihant Arden in Greater Noida West (Sectors 1 and 10), plus Arihant Seasons in Sector 22D on the Yamuna Expressway.",
  ghaziabad:
    "Five delivered residences — Arihant Harmony, Arihant Paradiso, Arihant Residency and Arihant Altura in Indirapuram, and Arihant Ambience at Crossing Republik on NH-24.",
  noida:
    "A single commercial address: Arihant Business Center in Sector 136, on the Noida–Greater Noida Expressway corridor.",
  faridabad:
    "Arihant South Winds at Surajkund — a residential project near the Aravalli foothills, in the greener southern edge of NCR.",
};

export default function CityPage({ citySlug }) {
  const { city: routeCity } = useParams();
  const city = citySlug || routeCity;
  const meta = CITIES.find((c) => c.slug === city);
  const list = meta ? projectsByCity(city) : [];
  const [tab, setTab] = useState("All");
  useEffect(() => {
    setTab("All");
    if (meta) track("page_view", { view: "city", city });
  }, [city, meta]);
  if (!meta) return <NotFound />;

  const title = "Arihant Projects in " + meta.name + " — Arihant Group | Authorized Channel Partner";
  const description =
    "Explore " +
    list.length +
    " Arihant Group projects in " +
    meta.name +
    ": " +
    list.slice(0, 4).map((p) => p.name).join(", ") +
    (list.length > 4 ? " and more" : "") +
    ". Prices, galleries and RERA details. Call +91 87997 56026.";

  const ongoing = list.filter((p) => p.status === "Ongoing");
  const completed = list.filter((p) => p.status === "Completed");
  const configs = [...new Set(list.map((p) => p.config).filter(Boolean))];
  const others = CITIES.filter((c) => c.slug !== city);
  const shown = tab === "All" ? list : list.filter((p) => p.status === tab);
  const tabs = [
    ["All", list.length],
    ...(ongoing.length ? [["Ongoing", ongoing.length]] : []),
    ...(completed.length ? [["Completed", completed.length]] : []),
  ];

  const faqs = [
    {
      q: "How many Arihant Group projects are there in " + meta.name + "?",
      a:
        "This website lists " + list.length + " Arihant Group project" + (list.length === 1 ? "" : "s") +
        " in " + meta.name + ": " + list.map((p) => p.name).join(", ") +
        ". " + (ongoing.length ? ongoing.length + " ongoing" : "None ongoing") +
        (completed.length ? " and " + completed.length + " completed" : "") + ".",
    },
    {
      q: "What configurations are available in " + meta.name + "?",
      a: configs.length
        ? "Published configurations in " + meta.name + " include " + configs.join(", ") + ". Floor plans and sizes are shared on enquiry."
        : "Configuration details for the " + meta.name + " project are available on enquiry — call " + SITE.phoneDisplay + ".",
    },
    {
      q: "What are the prices of Arihant projects in " + meta.name + "?",
      a: "Every project here is priced on request — the developer publishes no price list. Send an enquiry or call " + SITE.phoneDisplay + " for the current price list and availability" + (completed.length ? "; completed-project availability is subject to resale confirmation" : "") + ".",
    },
    {
      q: "Are the " + meta.name + " projects RERA registered?",
      a: list.some((p) => p.rera)
        ? "RERA numbers are shown on the project pages where the developer publishes them (" +
          list.filter((p) => p.rera).map((p) => p.name + ": " + p.rera).join("; ") +
          "). Where no number is published, the page says so — always verify on the state RERA portal before booking."
        : "No RERA number is published for the " + meta.name + " project" + (list.length === 1 ? "" : "s") + " yet — each project page states this clearly. Always verify registration on the state RERA portal before booking.",
    },
    {
      q: "How do I book a site visit in " + meta.name + "?",
      a: "Use the enquiry form on this page, call " + SITE.phoneDisplay + " or WhatsApp our desk. We will confirm a slot and share the exact location pin before your visit.",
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
          { "@type": "ListItem", position: 3, name: "Arihant Projects in " + meta.name, item: SITE.url + "/projects-in-" + city },
        ],
      },
      {
        "@type": "ItemList",
        name: "Arihant Projects in " + meta.name,
        itemListElement: list.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name + " — " + (p.location || meta.name),
          url: SITE.url + "/projects/" + p.slug,
        })),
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

  return (
    <div className="ah-home">
      <Seo title={title} description={description} path={"projects-in-" + city} image={meta.img} jsonLd={jsonLd} />
      <div className="ah-wrap">
        <Crumbs trail={[["Home", "/"], ["Projects", "/projects"], [meta.name, null]]} />
      </div>

      {/* ---------- Hero ---------- */}
      <PageHero
        eyebrow={"ARIHANT GROUP IN " + meta.name.toUpperCase()}
        title={
          <>
            Arihant Group projects in <em>{meta.name}</em>
          </>
        }
        sub={WHY_CITY[city]}
        img={meta.img}
        imgAlt={"Arihant Group projects in " + meta.name}
      >
        <ul className="ahp-hero-stats">
          <li>
            <b>{list.length} project{list.length === 1 ? "" : "s"}</b>
            <span>In {meta.name}</span>
          </li>
          {ongoing.length > 0 && (
            <li>
              <b>{ongoing.length}</b>
              <span>Ongoing</span>
            </li>
          )}
          {completed.length > 0 && (
            <li>
              <b>{completed.length}</b>
              <span>Completed</span>
            </li>
          )}
          <li>
            <b>On Request</b>
            <span>Every Price</span>
          </li>
        </ul>
        <div className="ahp-hero-ctas">
          <AnchorBtn to="featured">Explore Projects →</AnchorBtn>
          <AnchorBtn to="enquire" className="ah-btn ghost lg">Get Price Details</AnchorBtn>
          <a
            className="ah-btn ghost lg"
            href={"tel:+" + SITE.phoneIntl}
            onClick={() => track("call_click", { city })}
          >
            ☎ {SITE.phoneDisplay}
          </a>
        </div>
      </PageHero>

      {/* ---------- Feature strip ---------- */}
      <AhFeatureStrip
        items={[
          [list.length + " Project" + (list.length === 1 ? "" : "s") + " in " + meta.name, configs.length ? configs.join(" · ") : "Details on enquiry"],
          ["Price on Request", "Current price list from the desk"],
          ["Authorized Channel Partner", "Official details, honest advice"],
          ["Site Visit Assistance", "Book a visit in " + meta.name],
        ]}
      />

      {/* ---------- Why + Popular searches ---------- */}
      <section className="ah-section ahp-sec" id="why" aria-labelledby="ahp-why-h">
        <div className="ah-wrap">
          <div className="ahp-two-col">
            <div>
              <Eyebrow left>WHY CHOOSE {meta.name.toUpperCase()}</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-why-h">
                Why Arihant Group in <em>{meta.name}</em>?
              </h2>
              <div className="ahp-prose">
                <p>{WHY_CITY[city]}</p>
                {list[0] && list[0].locality && <p>{list[0].locality}</p>}
                <p>
                  Tell our desk your commute, budget and preferred configuration and we will
                  shortlist the {meta.name} options that genuinely fit — with current price lists
                  on request and RERA details verified before you book.
                </p>
              </div>
            </div>
            <div>
              <h3 className="ah-faq-h">Popular Searches</h3>
              <div className="ahp-pills">
                {list.map((p) => (
                  <Link key={p.slug} className="ahp-chip" to={"/projects/" + p.slug}>
                    {p.name}
                  </Link>
                ))}
                {configs.map((c) => (
                  <Link key={c} className="ahp-chip" to={"/projects?city=" + city + "&config=" + c.replace(/[^0-9]/g, "").slice(0, 1)}>
                    {c} in {meta.name}
                  </Link>
                ))}
                {ongoing.length > 0 && (
                  <Link className="ahp-chip" to={"/projects?city=" + city + "&status=Ongoing"}>
                    Ongoing projects in {meta.name}
                  </Link>
                )}
                {completed.length > 0 && (
                  <Link className="ahp-chip" to={"/projects?city=" + city + "&status=Completed"}>
                    Ready-to-move in {meta.name}
                  </Link>
                )}
                <Link className="ahp-chip" to="/projects">
                  All Arihant Group projects
                </Link>
              </div>
              <img
                className="ahp-side-img"
                src={meta.img}
                alt={"Arihant Group projects in " + meta.name}
                loading="lazy"
                decoding="async"
                width="800"
                height="560"
                style={{ marginTop: 28, height: 300 }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Featured projects + status tabs ---------- */}
      <section className="ah-section ah-about ahp-sec" id="featured" aria-labelledby="ahp-city-list-h">
        <div className="ah-wrap">
          <Eyebrow>FEATURED PROJECTS</Eyebrow>
          <h2 className="ah-h2" id="ahp-city-list-h">
            Projects in <em>{meta.name}</em>
          </h2>
          <p className="ah-sub" role="status">
            {shown.length} of {list.length} project{list.length === 1 ? "" : "s"}
            {configs.length ? " · " + configs.join(" · ") : ""} · Price on Request
            {completed.length > 0 ? " · completed-project availability subject to resale confirmation" : ""}
          </p>
          <div className="ahp-tabs" role="tablist" aria-label="Filter projects by status" style={{ justifyContent: "center" }}>
            {tabs.map(([label, count]) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={String(tab === label)}
                className={"ahp-tab-btn" + (tab === label ? " on" : "")}
                onClick={() => setTab(label)}
              >
                {label} ({count})
              </button>
            ))}
          </div>
          {shown.length ? (
            <div className="ah-grid3">
              {shown.map((p, i) => (
                <AhProjectCard key={p.slug} p={p} eager={i < 3} />
              ))}
            </div>
          ) : (
            <div className="ah-empty">
              <h3>No {tab.toLowerCase()} projects in {meta.name} right now</h3>
              <p>Try another tab — or ask us what is coming up.</p>
              <button type="button" className="ah-btn ghost" onClick={() => setTab("All")}>
                Show all projects
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Price table ---------- */}
      <section className="ah-section ahp-sec" id="price-list" aria-labelledby="ahp-city-price-h">
        <div className="ah-wrap">
          <Eyebrow>PRICE LIST</Eyebrow>
          <h2 className="ah-h2" id="ahp-city-price-h">
            {meta.name} Project <em>Prices</em>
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
                {list.map((p) => (
                  <tr key={p.slug}>
                    <td>
                      <Link to={"/projects/" + p.slug} style={{ color: "var(--ah-maroon)", fontWeight: 800, textDecoration: "none" }}>
                        {p.name}
                      </Link>
                    </td>
                    <td>{locLine(p)}</td>
                    <td>{configLabel(p)}</td>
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
        </div>
      </section>

      {/* ---------- Best locations ---------- */}
      <section className="ah-section ah-about" aria-labelledby="other-cities">
        <div className="ah-wrap">
          <Eyebrow>BEST LOCATIONS</Eyebrow>
          <h2 className="ah-h2" id="other-cities">
            Explore Other <em>Cities</em>
          </h2>
          <p className="ah-sub">Arihant Group projects across the rest of Delhi NCR.</p>
          <div className="ah-grid3">
            {others.map((c) => (
              <article className="ah-loc-card" key={c.slug}>
                <img src={c.img} alt={"Arihant Group projects in " + c.name} loading="lazy" decoding="async" width="640" height="360" />
                <div>
                  <h3>{c.name}</h3>
                  <p>
                    {projectsByCity(c.slug).length} project
                    {projectsByCity(c.slug).length === 1 ? "" : "s"} · Price on Request
                  </p>
                  <Link className="ah-btn" to={"/projects-in-" + c.slug}>
                    Explore Projects in {c.name} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ + enquiry form ---------- */}
      <section className="ah-section ahp-sec" id="faq" aria-labelledby="ahp-city-faq-h">
        <div className="ah-wrap">
          <div className="ahp-two-col">
            <div>
              <Eyebrow left>GOOD TO KNOW</Eyebrow>
              <h2 className="ah-h2 left" id="ahp-city-faq-h">
                {meta.name} <em>FAQs</em>
              </h2>
              <AhFaqs faqs={faqs} />
            </div>
            <aside id="enquire" aria-label={"Enquire about projects in " + meta.name}>
              <AhLeadCard
                project={list[0] || null}
                variant="sticky"
                source={meta.name + " city page enquiry"}
                configOptions={configs}
                heading={"Enquire — " + meta.name}
                sub={"Price list, availability and a site visit for Arihant Group projects in " + meta.name + "."}
              />
            </aside>
          </div>
        </div>
      </section>

      <AhCtaBand
        title={"Looking for a home in " + meta.name + "?"}
        sub="Get personalised project options, price details and site visit assistance from the authorized channel partner desk."
        btnLabel="Request a Call Back →"
        to="enquire"
      />
    </div>
  );
}
