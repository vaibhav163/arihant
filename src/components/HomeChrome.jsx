import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { CITIES, SITE } from "../config.js";
import { LANDINGS } from "../data/landingPages.js";
import { PROJECTS, projectBySlug, projectsByCity, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";

// New-design header/footer — site-wide in the all-pages preview.
// No unverified email/social/privacy links.
const PROJECT_LINKS = [
  ["All Projects", "/projects"],
  ["Residential Projects", "/residential-projects"],
  ["Commercial Projects", "/commercial-projects"],
  ["2 BHK Flats", "/2-bhk-flats"],
  ["3 BHK Flats", "/3-bhk-flats"],
  ["4 BHK Flats", "/4-bhk-flats"],
  ["5 BHK Flats", "/5-bhk-flats"],
  ["Ongoing Projects", "/projects?status=Ongoing"],
  ["Completed Projects", "/projects?status=Completed"],
];

function Drop({ label, links }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="ah-drop"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="ah-navlink"
        aria-expanded={String(open)}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="ah-menu" role="menu">
          {links.map(([text, to]) => (
            <Link key={to + text} to={to} role="menuitem" onClick={() => setOpen(false)}>
              {text}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function HomeHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="ah-head">
      <div className="ah-wrap ah-head-in">
        <Link className="ah-brand" to="/" aria-label="Arihant  — home" onClick={close}>
          <img src={SITE.logo} alt="" width="46" height="46" />
          <span className="ah-brand-text">
            <b>Arihant</b>
          </span>
        </Link>
        <button
          type="button"
          className="ah-burger"
          aria-expanded={String(open)}
          aria-controls="ahNav"
          aria-label="Menu"
          onClick={() => setOpen((o) => !o)}
        >
          ☰
        </button>
        <nav className={"ah-nav" + (open ? " open" : "")} id="ahNav" aria-label="Main">
          <NavLink to="/" end className="ah-navlink" onClick={close}>
            Home
          </NavLink>
          <Drop label="Projects" links={PROJECT_LINKS} />
          <Drop
            label="Noida"
            links={[
              ["All Projects in Noida", "/projects-in-noida"],
              ...projectsByCity("noida").map((p) => [p.name, "/projects/" + p.slug]),
            ]}
          />
          <Drop
            label="Greater Noida"
            links={[
              ["All Projects in Greater Noida", "/projects-in-greater-noida"],
              ...projectsByCity("greater-noida").map((p) => [p.name, "/projects/" + p.slug]),
            ]}
          />
          <Drop
            label="Ghaziabad"
            links={[
              ["All Projects in Ghaziabad", "/projects-in-ghaziabad"],
              ...projectsByCity("ghaziabad").map((p) => [p.name, "/projects/" + p.slug]),
            ]}
          />
          <Drop
            label="Faridabad"
            links={[
              ["All Projects in Faridabad", "/projects-in-faridabad"],
              ...projectsByCity("faridabad").map((p) => [p.name, "/projects/" + p.slug]),
            ]}
          />
          <NavLink to="/blogs" className="ah-navlink" onClick={close}>
            Blogs
          </NavLink>
          <NavLink to="/about" className="ah-navlink" onClick={close}>
            About
          </NavLink>
          <NavLink to="/contact" className="ah-navlink" onClick={close}>
            Contact
          </NavLink>
        </nav>
        <a
          className="ah-head-call"
          href={"tel:+" + SITE.phoneIntl}
          data-track="call_click"
          onClick={() => track("call_click")}
        >
          ☎ {SITE.phoneDisplay}
        </a>
      </div>
    </header>
  );
}

export function HomeFooter() {
  const { pathname } = useLocation();
  // Pages without an on-page form (blog post, 404) send Enquire to /contact
  // instead of a dead #enquire anchor.
  const hasForm =
    pathname === "/" ||
    pathname === "/projects" ||
    pathname === "/blogs" ||
    pathname === "/about" ||
    pathname === "/contact" ||
    (pathname.startsWith("/projects/") && !!projectBySlug(pathname.slice(10))) ||
    CITIES.some((c) => pathname === "/projects-in-" + c.slug) ||
    LANDINGS.some((l) => pathname === "/" + l.slug);
  const enquireHref = hasForm ? "#enquire" : "/contact";
  return (
    <>
      <footer className="ah-foot">
        <div className="ah-wrap">
          <div className="ah-foot-grid">
            <div>
              <div className="ah-foot-brand">
                <img src={SITE.logo} alt="" width="48" height="48" loading="lazy" />
                <span>
                  <b>Arihant Group</b>
                  <small>Authorized Channel Partner</small>
                </span>
              </div>
              <p>
                Explore residential and commercial projects by Arihant Group in Noida, Greater
                Noida, Ghaziabad and Faridabad, offering modern homes, quality construction and
                well-planned communities.
              </p>
            </div>
            <nav aria-label="Quick links">
              <h3>Quick Links</h3>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/projects">Projects</Link></li>
                <li><Link to="/about">About Arihant Group</Link></li>
                <li><Link to="/blogs">Blog — Project Guides</Link></li>
                <li><Link to="/contact">Contact &amp; Enquire</Link></li>
                <li><a href="/sitemap.xml">Sitemap</a></li>
              </ul>
            </nav>
            <nav aria-label="Projects by location">
              <h3>Projects by Location</h3>
              <ul>
                {CITIES.map((c) => (
                  <li key={c.slug}>
                    <Link to={"/projects-in-" + c.slug}>Arihant Projects in {c.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Properties by BHK">
              <h3>Properties by BHK</h3>
              <ul>
                <li><Link to="/2-bhk-flats">2 BHK Flats</Link></li>
                <li><Link to="/3-bhk-flats">3 BHK Flats</Link></li>
                <li><Link to="/4-bhk-flats">4 BHK Flats</Link></li>
                <li><Link to="/5-bhk-flats">5 BHK Flats</Link></li>
                <li><Link to="/residential-projects">Residential Projects</Link></li>
                <li><Link to="/commercial-projects">Commercial Projects</Link></li>
                <li><Link to="/projects?status=Completed">Ready-to-Move Flats</Link></li>
                <li><Link to="/projects?status=Ongoing">Under-Construction Projects</Link></li>
              </ul>
            </nav>
            <div>
              <h3>Get in Touch</h3>
              <ul className="ah-foot-contact">
                <li>
                  <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>
                    ☎ {SITE.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={waLink("Hi, I'm interested in an Arihant Group project.")}
                    target="_blank"
                    rel="noopener"
                    onClick={() => track("whatsapp_click")}
                  >
                    WhatsApp {SITE.phoneDisplay}
                  </a>
                </li>
                <li>Delhi NCR, India</li>
              </ul>
              <a className="ah-btn gold" href={enquireHref}>
                Book a Site Visit →
              </a>
            </div>
          </div>
          <div className="ah-disclaimer">
            <p>
              <b>Disclaimer:</b> This website is owned and operated by an authorized{" "}
              <b>channel partner</b> of Arihant Group (Arihant Buildcon Pvt. Ltd.) and is not the
              official website of Arihant Group (arihantbuildcon.com). Project names, images and
              details are shown for information only; please verify the latest information,
              availability and RERA registration on the official project pages or the developer’s
              official website before booking. {PROJECTS.length} projects are listed on this
              website.
            </p>
            <p>© 2026 Arihant Group — Authorized Channel Partner. All Rights Reserved.</p>
          </div>
        </div>
      </footer>
      <div className="action-bar">
        <a className="btn small" href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>
          ☎ Call now
        </a>
        <a
          className="btn small wa"
          target="_blank"
          rel="noopener"
          onClick={() => track("whatsapp_click")}
          href={waLink("Hi, I'm interested in an Arihant Group project.")}
        >
          WhatsApp
        </a>
        <a className="btn small on-dark" href={enquireHref}>
          Enquire
        </a>
      </div>
    </>
  );
}
