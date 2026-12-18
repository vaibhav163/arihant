import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { AhEnquiry, AhFeatureStrip, AhProjectCard, AhStatsStrip, AnchorBtn, Crumbs, Eyebrow, PageHero } from "../components/AhShared.jsx";
import Seo from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS } from "../data/projects.js";
import { track } from "../lib/tracking.js";

const TYPES = ["Residential", "Commercial"];
const STATUSES = ["Ongoing", "Completed"];
const CONFIGS = ["2", "3", "4"];

function ChipGroup({ label, options, value, onPick, allLabel }) {
  return (
    <div className="ahp-filter-group">
      <h2>{label}</h2>
      <div className="ahp-chips" role="group" aria-label={"Filter by " + label.toLowerCase()}>
        <button
          type="button"
          className={"ahp-chip" + (!value ? " on" : "")}
          aria-pressed={String(!value)}
          onClick={() => onPick("")}
        >
          {allLabel}
        </button>
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            className={"ahp-chip" + (value === v ? " on" : "")}
            aria-pressed={String(value === v)}
            onClick={() => onPick(v)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const city = params.get("city") || "";
  const type = params.get("type") || "";
  const status = params.get("status") || "";
  const config = params.get("config") || "";

  useEffect(() => {
    track("page_view", { view: "projects" });
  }, []);

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    return PROJECTS.filter((p) => {
      if (city && p.city !== city) return false;
      if (type && p.type !== type) return false;
      if (status && p.status !== status) return false;
      if (config && !p.config.includes(config)) return false;
      if (q) {
        const hay = (p.name + " " + p.location + " " + p.cityName + " " + p.config + " " + p.type).toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [q, city, type, status, config]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "All Arihant Group Projects",
    itemListElement: PROJECTS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name + " — " + (p.location || p.cityName),
      url: SITE.url + "/projects/" + p.slug,
    })),
  };

  const ongoing = PROJECTS.filter((p) => p.status === "Ongoing").length;
  const completed = PROJECTS.filter((p) => p.status === "Completed").length;

  return (
    <div className="ah-home">
      <Seo
        title={"All Arihant Group Projects (" + PROJECTS.length + ") — Greater Noida, Ghaziabad, Noida & Faridabad"}
        description={
          "Browse all " +
          PROJECTS.length +
          " Arihant Group projects with galleries and RERA details across " +
          CITIES.length +
          " cities. Filter by city or type, or call +91 87997 56026."
        }
        path="projects"
        jsonLd={jsonLd}
      />
      <div className="ah-wrap">
        <Crumbs trail={[["Home", "/"], ["Projects", null]]} />
      </div>
      <PageHero
        eyebrow="EXPLORE THE PORTFOLIO"
        title={
          <>
            All Arihant Group <em>projects</em>
          </>
        }
        sub="Residences and commercial spaces across Greater Noida, Ghaziabad, Noida and Faridabad — every price is shared on request, straight from the channel partner desk."
        img="/images/home-new/residential.webp"
        imgAlt="Arihant Group residential projects in Delhi NCR"
      >
        <ul className="ahp-hero-stats">
          <li>
            <b>{PROJECTS.length}</b>
            <span>Projects Listed</span>
          </li>
          <li>
            <b>{ongoing}</b>
            <span>Ongoing</span>
          </li>
          <li>
            <b>{completed}</b>
            <span>Completed</span>
          </li>
          <li>
            <b>{CITIES.length}</b>
            <span>NCR Cities</span>
          </li>
        </ul>
        <div className="ahp-hero-ctas">
          <AnchorBtn to="projects-list">Explore Projects →</AnchorBtn>
          <AnchorBtn to="enquire" className="ah-btn ghost lg">Get Price Details</AnchorBtn>
        </div>
      </PageHero>

      <AhStatsStrip
        items={[
          [String(PROJECTS.length), "Projects Listed"],
          [String(ongoing), "Ongoing Projects"],
          [String(completed), "Completed Projects"],
          [String(CITIES.length), "NCR Cities"],
        ]}
      />
      <AhFeatureStrip
        items={[
          ["Authorized Channel Partner", "Official project details, honest advice"],
          ["Price on Request", "Current price list from the desk"],
          ["RERA Verified Where Published", "No guessed registration numbers"],
          ["Site Visit Assistance", "Book a visit for any project"],
        ]}
      />

      <section className="ah-section ahp-sec" id="projects-list" aria-labelledby="ahp-list-h">
        <div className="ah-wrap">
          <Eyebrow>FIND YOUR HOME</Eyebrow>
          <h2 className="ah-h2" id="ahp-list-h">
            Search &amp; <em>Filter Projects</em>
          </h2>
          <p className="ah-sub">
            Filter by location, configuration, status or type. Availability in completed projects
            is subject to resale confirmation.
          </p>

          <div className="ahp-filter-card" role="search">
            <div className="ahp-search-row">
              <label>
                <span className="ah-sr">Search projects</span>
                <input
                  id="pq"
                  type="search"
                  placeholder="Search by project, sector or city…"
                  value={q}
                  onChange={(e) => set("q", e.target.value)}
                />
              </label>
              <button
                type="button"
                className="ah-btn ghost"
                onClick={() => setParams({}, { replace: true })}
              >
                Clear all filters
              </button>
            </div>
            <div className="ahp-filter-groups">
              <ChipGroup
                label="Location"
                allLabel="All cities"
                value={city}
                onPick={(v) => set("city", v)}
                options={CITIES.map((c) => [c.slug, c.name])}
              />
              <ChipGroup
                label="Configuration"
                allLabel="All configurations"
                value={config}
                onPick={(v) => set("config", v)}
                options={CONFIGS.map((n) => [n, n + " BHK"])}
              />
              <ChipGroup
                label="Status"
                allLabel="All statuses"
                value={status}
                onPick={(v) => set("status", v)}
                options={STATUSES.map((s) => [s, s])}
              />
              <ChipGroup
                label="Type"
                allLabel="All types"
                value={type}
                onPick={(v) => set("type", v)}
                options={TYPES.map((t) => [t, t])}
              />
            </div>
          </div>

          <p className="ah-result-count" role="status">
            {results.length} of {PROJECTS.length} projects
          </p>

          {results.length ? (
            <div className="ah-grid3">
              {results.map((p, i) => (
                <AhProjectCard key={p.slug} p={p} eager={i < 3} />
              ))}
            </div>
          ) : (
            <div className="ah-empty">
              <h3>No projects match that search</h3>
              <p>Try a different city, type or keyword — or ask us on WhatsApp and we’ll suggest options.</p>
              <button
                type="button"
                className="ah-btn ghost"
                onClick={() => setParams({}, { replace: true })}
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      <AhEnquiry
        heading={
          <>
            Enquire About <em>Arihant Group</em> Projects
          </>
        }
        source="projects page enquiry"
      />
    </div>
  );
}
