import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, projectBySlug, waLink } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { track } from "../lib/tracking.js";
import "./home-new.css";

// New-design homepage (preview) — coded sections from the owner's 12
// reference images. Prices are On Request for every project, so the
// search has no fake budget filter: the budget slot honestly reads
// "Price on Request". Header/footer for this page live in HomeChrome.

const FAQS = [
  {
    q: "Where are Arihant Group projects located?",
    a: "Arihant Group has residential and commercial projects in Noida, Greater Noida, Ghaziabad and Faridabad, with good connectivity, social infrastructure and growth potential.",
  },
  {
    q: "What types of properties does Arihant Group offer?",
    a: "Mostly residential apartments — 2, 3 and 4 BHK homes across Greater Noida, Ghaziabad and Faridabad — plus commercial space at the Arihant Business Center in Sector 136, Noida.",
  },
  {
    q: "Are there ready-to-move-in projects by Arihant Group?",
    a: "Yes. Delivered projects include Arihant Arden and Arihant Ambar in Greater Noida West and Arihant Ambience, Harmony, Paradiso and Residency in Ghaziabad. Availability in completed projects is subject to resale confirmation — enquire for current options.",
  },
  {
    q: "What configurations are available in Arihant projects?",
    a: "Configurations range from 2 & 3 BHK apartments to premium 3 & 4 BHK residences, depending on the project. Use the search above to filter projects by configuration.",
  },
  {
    q: "How can I get the latest price and availability?",
    a: "Prices for Arihant Group projects are shared on request. Call or WhatsApp +91 87997 56026, or send the enquiry form on this page, and our channel partner desk will share the current price list and availability.",
  },
  {
    q: "Can I schedule a site visit for an Arihant Group project?",
    a: "Yes. Book a site visit through the enquiry form on this page or on WhatsApp, and our desk will confirm a time and assist you at the project.",
  },
];

const BHK_CARDS = [
  {
    n: "2",
    img: "/images/home-new/bhk2.webp",
    text: "Smartly planned homes for modern families, with comfort and convenience.",
    points: ["Efficient Layouts", "Family Friendly", "Modern Amenities"],
  },
  {
    n: "3",
    img: "/images/home-new/bhk3.webp",
    text: "Spacious and versatile residences that offer the right balance of space, style and luxury.",
    points: ["Larger Living Space", "Greater Comfort", "Premium Amenities"],
  },
  {
    n: "4",
    img: "/images/home-new/bhk4.webp",
    text: "Premium, expansive homes designed for a luxury lifestyle and multi-generational living.",
    points: ["Expansive Layouts", "Ideal for Large Families", "High-end Living"],
  },
];

const LOCATION_CARDS = [
  {
    slug: "noida",
    name: "Noida",
    img: "/images/home-new/loc-noida.webp",
    text: "Premium residences with excellent connectivity, modern infra and a thriving lifestyle.",
  },
  {
    slug: "greater-noida",
    name: "Greater Noida",
    img: "/images/home-new/loc-greater-noida.webp",
    text: "Spacious homes, wider greens and great investment potential for homebuyers.",
  },
  {
    slug: "ghaziabad",
    name: "Ghaziabad",
    img: "/images/home-new/loc-ghaziabad.webp",
    text: "Well-connected residential projects with modern amenities in prime neighbourhoods.",
  },
  {
    slug: "faridabad",
    name: "Faridabad",
    img: "/images/home-new/loc-faridabad.webp",
    text: "Developed locations with a balanced blend of comfort, connectivity and urban convenience.",
  },
];

function Eyebrow({ children }) {
  return (
    <p className="ah-eyebrow">
      <span aria-hidden="true" />
      {children}
      <span aria-hidden="true" />
    </p>
  );
}

function badge(p) {
  if (p.slug === "arihant-seasons") return ["NEW LAUNCH", "new"];
  if (p.status === "Completed") return ["COMPLETED", "done"];
  return [p.status.toUpperCase(), "ongoing"];
}

function ProjectMiniCard({ p }) {
  const [label, cls] = badge(p);
  return (
    <article className="ah-card">
      <div className="ah-card-img">
        <img src={p.hero} alt={p.name + " — " + p.location} loading="lazy" decoding="async" width="720" height="480" />
        <span className={"ah-badge " + cls}>{label}</span>
      </div>
      <div className="ah-card-body">
        <h3>{p.name}</h3>
        <p className="ah-card-loc">⌖ {p.location}</p>
        <p className="ah-card-config">
          {p.config ? p.config + (p.type === "Residential" ? " Residences" : "") : p.type + " Spaces"}
        </p>
        <ul className="ah-card-points">
          <li>{p.cityName}</li>
          <li>{p.status}</li>
          <li>{p.rera ? "RERA ✓" : "Price on Request"}</li>
        </ul>
        <Link className="ah-btn" to={"/projects/" + p.slug}>
          View Details →
        </Link>
      </div>
    </article>
  );
}

export default function Home() {
  const toast = useToast();
  const [type, setType] = useState("Residential");
  const [city, setCity] = useState("");
  const [config, setConfig] = useState("");
  const [status, setStatus] = useState("");
  const [applied, setApplied] = useState({ type: "Residential", city: "", config: "", status: "" });
  const [page, setPage] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [formProject, setFormProject] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "", consent: false });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const trackRef = useRef(null);

  useEffect(() => {
    track("page_view", { view: "home" });
  }, []);

  const results = useMemo(
    () =>
      PROJECTS.filter((p) => {
        if (applied.type && p.type !== applied.type) return false;
        if (applied.city && p.city !== applied.city) return false;
        if (applied.status && p.status !== applied.status) return false;
        if (applied.config && !p.config.includes(applied.config)) return false;
        return true;
      }),
    [applied]
  );

  const pages = Math.max(1, Math.ceil(results.length / 4));

  function scrollToProjects() {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  }
  function applyFilter(next) {
    setApplied(next);
    setPage(0);
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    scrollToProjects();
  }
  function onSearch() {
    applyFilter({ type, city, config, status });
  }
  function goPage(i) {
    const idx = Math.min(Math.max(i, 0), pages - 1);
    setPage(idx);
    const el = trackRef.current;
    if (el) el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
  }
  function bookVisit(slug) {
    if (slug) setFormProject(slug);
    document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth" });
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(form.name)) errs.name = "Please enter your name.";
    if (!validPhone(form.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = "Enter a valid email address.";
    if (!form.consent) errs.consent = "Please tick the consent box so we can contact you.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const projectName = (projectBySlug(formProject) || {}).name || "General enquiry";
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      project: projectName,
      message:
        (form.message.trim() || "Please share details.") +
        (form.email.trim() ? " (Email: " + form.email.trim() + ")" : "") +
        " [Homepage enquiry, consent given]",
      _subject: "New Arihant enquiry — " + projectName,
      _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, formProject || "general", toast);
    if (sent) {
      setForm({ name: "", phone: "", email: "", message: "", consent: false });
      setErrors({});
    }
    setSending(false);
  }

  const seasons = projectBySlug("arihant-seasons");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Arihant Group Projects in Greater Noida, Ghaziabad, Noida & Faridabad",
        itemListElement: PROJECTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name + " — " + (p.location || p.cityName),
          url: SITE.url + "/projects/" + p.slug,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="ah-home">
      <Seo title={PAGE_SEO.home.t} description={PAGE_SEO.home.d} path="" jsonLd={jsonLd} />

      {/* ---------- Hero ---------- */}
      <section className="ah-hero">
        <div className="ah-wrap ah-hero-in">
          <div className="ah-hero-text">
            <p className="ah-hero-eyebrow">EXPLORE ARIHANT GROUP PROJECTS</p>
            <h1>
              Premium Homes in <em>Noida &amp; Greater Noida</em>
            </h1>
            <p className="ah-lede">
              Discover thoughtfully designed 2, 3 &amp; 4 BHK residences by Arihant Group across
              prime locations in Delhi NCR.
            </p>
            <ul className="ah-hero-points">
              <li><b>2, 3 &amp; 4 BHK</b><span>Residences</span></li>
              <li><b>Prime</b><span>Locations</span></li>
              <li><b>Modern</b><span>Amenities</span></li>
            </ul>
            <div className="ah-cta-row">
              <a className="ah-btn lg" href="#projects">Explore Projects →</a>
              <button type="button" className="ah-btn lg ghost" onClick={() => bookVisit("")}>
                Book a Site Visit
              </button>
            </div>
          </div>
          <figure className="ah-hero-img">
            <img src="/images/home-new/hero.webp" alt="Arihant Group premium residences with landscaped greens and pool" width="770" height="695" fetchPriority="high" />
            <figcaption>Illustrative image</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- Search ---------- */}
      <section className="ah-section ah-search-sec" aria-labelledby="ah-search-h">
        <div className="ah-wrap">
          <Eyebrow>FIND YOUR IDEAL HOME</Eyebrow>
          <h2 className="ah-h2" id="ah-search-h">
            Search Properties in <em>Delhi NCR</em>
          </h2>
          <p className="ah-sub">
            Explore Arihant Group residences by location, configuration and project status.
          </p>
          <div className="ah-search">
            <div className="ah-tabs" role="tablist" aria-label="Property type">
              {["Residential", "Commercial"].map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={String(type === t)}
                  className={"ah-tab" + (type === t ? " on" : "")}
                  onClick={() => setType(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="ah-search-bar">
              <label>
                <span>⌖ Location</span>
                <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Location">
                  <option value="">Select Location</option>
                  {CITIES.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Configuration</span>
                <select value={config} onChange={(e) => setConfig(e.target.value)} aria-label="Configuration">
                  <option value="">2 BHK, 3 BHK, 4 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4 BHK</option>
                </select>
              </label>
              <label>
                <span>Project Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Project status">
                  <option value="">All Projects</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed / Ready to Move</option>
                </select>
              </label>
              <div className="ah-budget" aria-label="Budget">
                <span>₹ Budget</span>
                <b>Price on Request</b>
              </div>
              <button type="button" className="ah-btn lg ah-search-btn" onClick={onSearch}>
                Search Properties
              </button>
            </div>
          </div>
          <ul className="ah-search-points">
            <li><b>Arihant Group</b><span>Projects</span></li>
            <li><b>Prime Locations</b><span>in NCR</span></li>
            <li><b>2, 3 &amp; 4 BHK</b><span>Options</span></li>
            <li><b>Site Visit &amp;</b><span>Expert Assistance</span></li>
          </ul>
        </div>
        <img className="ah-skyline" src="/images/home-new/skyline.webp" alt="" loading="lazy" width="1600" height="165" />
      </section>

      {/* ---------- Featured ---------- */}
      <section className="ah-section" aria-labelledby="ah-featured-h">
        <div className="ah-wrap ah-featured">
          <div>
            <p className="ah-eyebrow left"><span aria-hidden="true" />FEATURED PROJECT<span aria-hidden="true" /></p>
            <h2 className="ah-h2 left" id="ah-featured-h">
              Arihant <em>Seasons</em>
            </h2>
            <p className="ah-featured-loc">Sector 22D, Yamuna Expressway</p>
            <p className="ah-ribbon">New Launch</p>
            <p className="ah-featured-config">Premium 3 &amp; 4 BHK Residences</p>
            <ul className="ah-featured-points">
              <li>5 Clubhouses with Lifestyle Amenities</li>
              <li>Lush Green Landscapes</li>
              <li>Resort-Style Living</li>
              <li>Excellent Connectivity</li>
            </ul>
            {seasons?.rera && <p className="ah-rera">RERA: {seasons.rera} · Price on Request</p>}
            <div className="ah-cta-row">
              <Link className="ah-btn lg" to="/projects/arihant-seasons">Know More →</Link>
              <button type="button" className="ah-btn lg ghost" onClick={() => bookVisit("arihant-seasons")}>
                Book a Site Visit
              </button>
            </div>
          </div>
          <figure className="ah-featured-img">
            <img src="/images/home-new/featured.webp" alt="Arihant Seasons residences, Sector 22D Yamuna Expressway" loading="lazy" width="530" height="645" />
            <figcaption>Illustrative image</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- Projects carousel ---------- */}
      <section className="ah-section" id="projects" aria-labelledby="ah-projects-h">
        <div className="ah-wrap">
          <Eyebrow>EXPLORE OUR PROJECTS</Eyebrow>
          <h2 className="ah-h2" id="ah-projects-h">
            Arihant Group Projects in <em>Delhi NCR</em>
          </h2>
          <p className="ah-sub">
            A thoughtfully planned portfolio of residential developments across Noida, Greater
            Noida, Ghaziabad and Faridabad.
          </p>
          <p className="ah-result-count" role="status">
            Showing {results.length} {applied.type.toLowerCase()} project{results.length === 1 ? "" : "s"}
            {applied.city ? " in " + (CITIES.find((c) => c.slug === applied.city)?.name || "") : ""}
            {applied.config ? " · " + applied.config + " BHK" : ""}
            {applied.status ? " · " + applied.status : ""}
            {(applied.city || applied.config || applied.status) && (
              <button
                type="button"
                className="ah-clear"
                onClick={() => {
                  setCity(""); setConfig(""); setStatus("");
                  applyFilter({ type, city: "", config: "", status: "" });
                }}
              >
                Clear filters
              </button>
            )}
          </p>
          {results.length ? (
            <>
              <div className="ah-track" ref={trackRef}>
                {results.map((p) => (
                  <ProjectMiniCard key={p.slug} p={p} />
                ))}
              </div>
              <div className="ah-carousel-nav">
                <button type="button" aria-label="Previous projects" onClick={() => goPage(page - 1)} disabled={page === 0}>
                  ‹
                </button>
                <div className="ah-dots">
                  {Array.from({ length: pages }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={"Go to projects page " + (i + 1)}
                      aria-current={String(page === i)}
                      className={page === i ? "on" : ""}
                      onClick={() => goPage(i)}
                    />
                  ))}
                </div>
                <button type="button" aria-label="Next projects" onClick={() => goPage(page + 1)} disabled={page >= pages - 1}>
                  ›
                </button>
                <Link className="ah-view-all" to="/projects">View All Arihant Projects →</Link>
              </div>
            </>
          ) : (
            <div className="ah-empty">
              <p>No projects match this search. Try another location or configuration, or ask our desk.</p>
              <button type="button" className="ah-btn" onClick={() => bookVisit("")}>
                Ask Our Desk
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ---------- By BHK ---------- */}
      <section className="ah-section" aria-labelledby="ah-bhk-h">
        <div className="ah-wrap">
          <Eyebrow>EXPLORE BY CONFIGURATION</Eyebrow>
          <h2 className="ah-h2" id="ah-bhk-h">
            Find Your Perfect Home <em>by BHK</em>
          </h2>
          <p className="ah-sub">
            Choose from spacious and well-designed 2, 3 &amp; 4 BHK residences across Arihant Group
            projects in Noida, Greater Noida, Ghaziabad and Faridabad.
          </p>
          <div className="ah-grid3">
            {BHK_CARDS.map((c) => (
              <article className="ah-bhk-card" key={c.n}>
                <img src={c.img} alt={c.n + " BHK flat interior"} loading="lazy" width="495" height="260" />
                <div className="ah-bhk-body">
                  <h3><em>{c.n} BHK</em> Flats</h3>
                  <p>{c.text}</p>
                  <ul>
                    {c.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  <button
                    type="button"
                    className="ah-btn"
                    onClick={() => {
                      setType("Residential"); setConfig(c.n);
                      applyFilter({ type: "Residential", city: "", config: c.n, status: "" });
                    }}
                  >
                    Explore {c.n} BHK Homes →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- By location ---------- */}
      <section className="ah-section" aria-labelledby="ah-loc-h">
        <div className="ah-wrap">
          <Eyebrow>EXPLORE BY LOCATION</Eyebrow>
          <h2 className="ah-h2" id="ah-loc-h">
            Arihant Group Projects Across <em>Key Locations</em>
          </h2>
          <p className="ah-sub">
            Find Arihant Group residential projects in prime and fast-growing locations of Delhi NCR.
          </p>
          <div className="ah-grid4">
            {LOCATION_CARDS.map((c) => (
              <article className="ah-loc-card" key={c.slug}>
                <img src={c.img} alt={"Arihant Group projects in " + c.name} loading="lazy" width="370" height="160" />
                <div>
                  <h3>⌖ {c.name}</h3>
                  <p>{c.text}</p>
                  <Link className="ah-btn ghost" to={"/projects-in-" + c.slug}>
                    Explore Projects in {c.name} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="ah-cta-band">
            <div>
              <h3>Looking for Homes in a Specific Location?</h3>
              <p>Get personalized project options, price details and site visit assistance.</p>
            </div>
            <button type="button" className="ah-btn gold lg" onClick={() => bookVisit("")}>
              Request a Call Back →
            </button>
          </div>
        </div>
      </section>

      {/* ---------- By timeline ---------- */}
      <section className="ah-section" aria-labelledby="ah-status-h">
        <div className="ah-wrap">
          <Eyebrow>PROJECT STATUS</Eyebrow>
          <h2 className="ah-h2" id="ah-status-h">
            Choose Homes as per <em>Your Timeline</em>
          </h2>
          <p className="ah-sub">
            Explore Arihant Group projects that are ready to move in or currently under development.
          </p>
          <div className="ah-grid2">
            <article className="ah-split-card">
              <img src="/images/home-new/ready.webp" alt="Completed Arihant Group residences" loading="lazy" width="400" height="455" />
              <div>
                <span className="ah-badge done">✓ Ready to Move</span>
                <h3>Arihant Ready-to-Move Homes</h3>
                <p>Move in without waiting. Explore completed Arihant Group residences in prime locations.</p>
                <ul><li>Immediate Possession</li><li>Established Community</li><li>Functional Amenities</li></ul>
                <button
                  type="button"
                  className="ah-btn"
                  onClick={() => { setStatus("Completed"); applyFilter({ type: "Residential", city: "", config: "", status: "Completed" }); }}
                >
                  Explore Ready Homes →
                </button>
              </div>
            </article>
            <article className="ah-split-card">
              <img src="/images/home-new/ongoing.webp" alt="Arihant Group project under construction" loading="lazy" width="360" height="455" />
              <div>
                <span className="ah-badge ongoing">Under Construction</span>
                <h3>Arihant Ongoing Projects</h3>
                <p>Invest in well-planned, under-construction projects with modern designs and promising future value.</p>
                <ul><li>Multiple Options</li><li>High Growth Potential</li><li>Planned Possession</li></ul>
                <button
                  type="button"
                  className="ah-btn"
                  onClick={() => { setStatus("Ongoing"); applyFilter({ type: "Residential", city: "", config: "", status: "Ongoing" }); }}
                >
                  Explore Ongoing Projects →
                </button>
              </div>
            </article>
          </div>
          <div className="ah-cta-band">
            <div>
              <h3>Not Sure Which Project to Choose?</h3>
              <p>Share your budget, preferred location and possession timeline. Our team will help you find the right Arihant home.</p>
            </div>
            <button type="button" className="ah-btn light lg" onClick={() => bookVisit("")}>
              Get Expert Assistance →
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="ah-section" aria-labelledby="ah-cat-h">
        <div className="ah-wrap">
          <Eyebrow>PROPERTY CATEGORIES</Eyebrow>
          <h2 className="ah-h2" id="ah-cat-h">
            Residential &amp; Commercial <em>Properties</em>
          </h2>
          <p className="ah-sub">
            Explore a diverse range of Arihant Group residential developments and commercial spaces
            across Delhi NCR.
          </p>
          <div className="ah-grid2">
            <article className="ah-split-card">
              <img src="/images/home-new/residential.webp" alt="Arihant Group residential projects" loading="lazy" width="400" height="435" />
              <div>
                <h3>Residential Properties</h3>
                <p>Well-planned apartments for modern living, with great amenities, green spaces and excellent connectivity.</p>
                <ul><li>2, 3 &amp; 4 BHK Homes</li><li>Lifestyle Amenities</li><li>Green Surroundings</li></ul>
                <button
                  type="button"
                  className="ah-btn"
                  onClick={() => { setType("Residential"); applyFilter({ type: "Residential", city: "", config: "", status: "" }); }}
                >
                  Explore Residential Projects →
                </button>
              </div>
            </article>
            <article className="ah-split-card">
              <img src="/images/home-new/commercial.webp" alt="Arihant Group commercial properties" loading="lazy" width="390" height="435" />
              <div>
                <h3>Commercial Properties</h3>
                <p>Strategically located commercial spaces for businesses, retail and investments in key NCR locations.</p>
                <ul><li>Office Spaces</li><li>Retail Spaces</li><li>Investment Opportunity</li></ul>
                <button
                  type="button"
                  className="ah-btn"
                  onClick={() => { setType("Commercial"); applyFilter({ type: "Commercial", city: "", config: "", status: "" }); }}
                >
                  Explore Commercial Projects →
                </button>
              </div>
            </article>
          </div>
          <div className="ah-cta-band">
            <div>
              <h3>Residential or Commercial — We’ve Got You Covered</h3>
              <p>Get expert guidance to find the right Arihant property as per your needs and investment goals.</p>
            </div>
            <button type="button" className="ah-btn gold lg" onClick={() => bookVisit("")}>
              Book a Consultation →
            </button>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="ah-section ah-about" aria-labelledby="ah-about-h">
        <div className="ah-wrap ah-about-in">
          <div>
            <p className="ah-eyebrow left"><span aria-hidden="true" />ABOUT ARIHANT GROUP</p>
            <h2 className="ah-h2 left" id="ah-about-h">
              Arihant Group<br /><em>Building Better Communities</em>
            </h2>
            <p>
              Arihant Group is a reputed real estate developer in Delhi NCR, known for creating
              thoughtfully designed residential and commercial spaces. Since 1996, the group has
              delivered quality developments across Noida, Greater Noida, Ghaziabad and Faridabad,
              with a focus on modern living, green surroundings and long-term value.
            </p>
            <ul className="ah-about-points">
              <li><b>Since</b><span>1996</span></li>
              <li><b>Multiple</b><span>Landmarks</span></li>
              <li><b>Diverse</b><span>Portfolio</span></li>
              <li><b>Quality</b><span>&amp; Trust</span></li>
            </ul>
            <Link className="ah-btn lg" to="/about">Know More About Arihant Group →</Link>
          </div>
          <figure className="ah-about-img">
            <img src="/images/home-new/about.webp" alt="Arihant Group residential community with landscaped gardens" loading="lazy" width="620" height="760" />
            <figcaption>Illustrative image</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- Why + FAQ ---------- */}
      <section className="ah-section" aria-labelledby="ah-why-h">
        <div className="ah-wrap">
          <Eyebrow>WHY CHOOSE ARIHANT GROUP</Eyebrow>
          <h2 className="ah-h2" id="ah-why-h">
            Trusted Properties in <em>Delhi NCR</em>
          </h2>
          <div className="ah-why-grid">
            <div>
              <p>
                Arihant Group is a reputed real estate developer in Delhi NCR, known for
                thoughtfully planned residential and commercial projects. With a strong presence
                in Noida, Greater Noida, Ghaziabad and Faridabad, the group offers well-designed
                homes that combine modern living, green surroundings and excellent connectivity.
              </p>
              <p>
                Whether you are looking for a 2 BHK flat in Noida, a spacious 3 BHK apartment in
                Greater Noida or a premium 4 BHK home, Arihant Group has a wide range of options
                to match different lifestyles and budget preferences. The projects are known for
                quality construction, practical layouts and a host of lifestyle amenities such as
                clubhouse, fitness spaces, landscaped gardens and dedicated play areas.
              </p>
              <ul className="ah-why-points">
                <li>Prime Locations</li>
                <li>Well-Planned Projects</li>
                <li>Modern Amenities</li>
                <li>Reliable Developer</li>
              </ul>
              <img className="ah-why-img" src="/images/home-new/why.webp" alt="Arihant Group homes with landscaped greens" loading="lazy" width="740" height="200" />
            </div>
            <div>
              <h3 className="ah-faq-h">Frequently Asked <em>Questions</em></h3>
              <p className="ah-sub left">Quick answers to common queries about Arihant Group projects.</p>
              <div className="ah-faqs">
                {FAQS.map((f, i) => (
                  <div className={"ah-faq" + (openFaq === i ? " open" : "")} key={f.q}>
                    <button
                      type="button"
                      aria-expanded={String(openFaq === i)}
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    >
                      {f.q}
                      <span aria-hidden="true">{openFaq === i ? "−" : "+"}</span>
                    </button>
                    {openFaq === i && <p>{f.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Enquiry ---------- */}
      <section className="ah-section" id="enquire" aria-labelledby="ah-enq-h">
        <div className="ah-wrap">
          <Eyebrow>GET IN TOUCH</Eyebrow>
          <h2 className="ah-h2" id="ah-enq-h">
            Enquire About <em>Arihant Group</em> Projects
          </h2>
          <p className="ah-sub">
            Have a question or need assistance? Our team is here to help you with project details,
            prices and site visits.
          </p>
          <div className="ah-enquiry-grid">
            <div className="ah-contact-card">
              <img src="/images/home-new/enquiry.webp" alt="Arihant Group residences" loading="lazy" width="425" height="515" />
              <ul>
                <li>
                  <b>Call Us</b>
                  <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>{SITE.phoneDisplay}</a>
                </li>
                <li>
                  <b>Chat on WhatsApp</b>
                  <a
                    href={waLink("Hi, I'm interested in an Arihant Group project. Please share details.")}
                    target="_blank"
                    rel="noopener"
                    onClick={() => track("whatsapp_click")}
                  >
                    Get quick project updates
                  </a>
                </li>
                <li>
                  <b>Book a Site Visit</b>
                  <span>Explore the project in person</span>
                </li>
                <li>
                  <b>Project Locations</b>
                  <span>Noida | Greater Noida | Ghaziabad | Faridabad</span>
                </li>
              </ul>
            </div>
            <form className="ah-form" noValidate onSubmit={onSubmit}>
              <h3>Send an Enquiry</h3>
              <p>Share your details and our property expert will get in touch with you shortly.</p>
              <div className="ah-form-row">
                <label>
                  <span className="ah-sr">Your Name</span>
                  <input
                    type="text" name="name" autoComplete="name" placeholder="Your Name*"
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-invalid={String(!!errors.name)}
                  />
                  {errors.name && <small className="ah-err">{errors.name}</small>}
                </label>
                <label>
                  <span className="ah-sr">Mobile Number</span>
                  <input
                    type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="Mobile Number*"
                    value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    aria-invalid={String(!!errors.phone)}
                  />
                  {errors.phone && <small className="ah-err">{errors.phone}</small>}
                </label>
              </div>
              <label>
                <span className="ah-sr">Email ID (Optional)</span>
                <input
                  type="email" name="email" autoComplete="email" placeholder="Email ID (Optional)"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  aria-invalid={String(!!errors.email)}
                />
                {errors.email && <small className="ah-err">{errors.email}</small>}
              </label>
              <label>
                <span className="ah-sr">Project of Interest</span>
                <select value={formProject} onChange={(e) => setFormProject(e.target.value)} aria-label="Project of Interest">
                  <option value="">Project of Interest — General Enquiry</option>
                  {PROJECTS.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name} — {p.location}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="ah-sr">Your Message (Optional)</span>
                <textarea
                  name="message" rows="3" placeholder="Your Message (Optional)"
                  value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </label>
              <label className="ah-consent">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                />
                <span>
                  I agree to be contacted by the authorized channel partner desk over call, SMS,
                  email and WhatsApp regarding Arihant Group projects.
                </span>
              </label>
              {errors.consent && <small className="ah-err">{errors.consent}</small>}
              <button type="submit" className="ah-btn gold lg ah-submit" disabled={sending}>
                {sending ? "Sending…" : "Submit Enquiry →"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
