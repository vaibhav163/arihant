import { useState } from "react";
import { Link } from "react-router-dom";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, waLink } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { track } from "../lib/tracking.js";
import { useToast } from "./Toast.jsx";

// Shared pieces for the maroon/cream redesign (homepage theme, now
// site-wide in preview). Data honesty rules: prices are On Request for
// every project; a RERA number is shown only where the data file has a
// verified one (Seasons / One / Abode) — everywhere else the page says
// "Coming Soon" and points at the state RERA portal, with the data
// file's reraNote shown verbatim in the RERA section.

export function Eyebrow({ children, left = false }) {
  return (
    <p className={"ah-eyebrow" + (left ? " left" : "")}>
      <span aria-hidden="true" />
      {children}
      {!left && <span aria-hidden="true" />}
    </p>
  );
}

export function Crumbs({ trail }) {
  return (
    <nav className="ahp-crumbs" aria-label="Breadcrumb">
      {trail.map(([label, to], i) =>
        to ? (
          <span key={label + i}>
            <Link to={to}>{label}</Link>
            <span aria-hidden="true"> › </span>
          </span>
        ) : (
          <span key={label + i} aria-current="page">
            {label}
          </span>
        )
      )}
    </nav>
  );
}

export function badgeFor(p) {
  if (p.slug === "arihant-seasons") return ["NEW LAUNCH", "new"];
  if (p.status === "Completed") return ["COMPLETED", "done"];
  return [(p.status || "Ongoing").toUpperCase(), "ongoing"];
}

export function locLine(p) {
  if (!p.location) return p.cityName;
  return p.location.includes(p.cityName) ? p.location : p.location + ", " + p.cityName;
}

export function reraPortal(p) {
  return p.city === "faridabad"
    ? { name: "Haryana RERA portal", url: "https://haryanarera.gov.in" }
    : { name: "UP RERA portal", url: "https://up-rera.in" };
}

export function reraShort(p) {
  return p.rera ? p.rera : "Coming Soon — verify on " + reraPortal(p).name;
}

export function configLabel(p) {
  if (p.config) return p.config + (p.type === "Residential" ? " Residences" : "");
  return p.type === "Commercial" ? "Commercial Spaces" : "Configuration on Enquiry";
}

export function AhProjectCard({ p, eager = false }) {
  const [label, cls] = badgeFor(p);
  return (
    <article className="ah-card ah-grid-card">
      <Link className="ah-card-img ahp-card-link" to={"/projects/" + p.slug} aria-label={"View " + p.name}>
        <img
          src={p.hero}
          alt={p.name + " — " + locLine(p)}
          {...(eager ? { fetchPriority: "high" } : { loading: "lazy", decoding: "async" })}
          width="720"
          height="480"
        />
        <span className={"ah-badge " + cls}>{label}</span>
      </Link>
      <div className="ah-card-body">
        <h3>
          <Link className="ahp-card-title" to={"/projects/" + p.slug}>
            {p.name}
          </Link>
        </h3>
        <p className="ah-card-loc">⌖ {locLine(p)}</p>
        <p className="ah-card-config">{configLabel(p)}</p>
        <ul className="ah-card-points">
          <li>{p.cityName}</li>
          <li>{p.status}</li>
          <li>{p.rera ? "RERA ✓" : "Price on Request"}</li>
        </ul>
        <div className="ahp-card-foot">
          <span className="ahp-price">Price on Request</span>
          <Link className="ah-btn" to={"/projects/" + p.slug}>
            View Details →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function AhFaqs({ faqs, heading, sub }) {
  const [open, setOpen] = useState(0);
  return (
    <div>
      {heading && <h2 className="ah-faq-h">{heading}</h2>}
      {sub && <p className="ah-sub left">{sub}</p>}
      <div className="ah-faqs">
        {faqs.map((f, i) => (
          <div className={"ah-faq" + (open === i ? " open" : "")} key={f.q}>
            <button
              type="button"
              aria-expanded={String(open === i)}
              onClick={() => setOpen(open === i ? -1 : i)}
            >
              {f.q}
              <span aria-hidden="true">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && <p>{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

// Enquiry section used on every redesigned page that carries an on-page
// form (same design + lead pipeline as the homepage form: EmailJS via
// submitLead, WhatsApp fallback). Project dropdown lists all 12 projects
// plus a General option; defaultProject preselects one.
export function AhEnquiry({
  heading = "Enquire About Arihant Group Projects",
  sub = "Have a question or need assistance? Our team is here to help you with project details, prices and site visits.",
  defaultProject = "",
  source = "page enquiry",
  img = "/images/home-new/enquiry.webp",
  imgAlt = "Arihant Group residences",
  children = null,
}) {
  const toast = useToast();
  const [formProject, setFormProject] = useState(defaultProject || "");
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "", consent: false });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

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
        " [" + source + ", consent given]",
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

  return (
    <section className="ah-section" id="enquire" aria-labelledby="ahp-enq-h">
      <div className="ah-wrap">
        <Eyebrow>GET IN TOUCH</Eyebrow>
        <h2 className="ah-h2" id="ahp-enq-h">
          {heading}
        </h2>
        <p className="ah-sub">{sub}</p>
        <div className="ah-enquiry-grid">
          <div className="ah-contact-card">
            <img src={img} alt={imgAlt} loading="lazy" width="425" height="515" />
            <ul>
              <li>
                <b>Call Us</b>
                <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>
                  {SITE.phoneDisplay}
                </a>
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
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Your Name*"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  aria-invalid={String(!!errors.name)}
                />
                {errors.name && <small className="ah-err">{errors.name}</small>}
              </label>
              <label>
                <span className="ah-sr">Mobile Number</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="Mobile Number*"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  aria-invalid={String(!!errors.phone)}
                />
                {errors.phone && <small className="ah-err">{errors.phone}</small>}
              </label>
            </div>
            <label>
              <span className="ah-sr">Email ID (Optional)</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Email ID (Optional)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-invalid={String(!!errors.email)}
              />
              {errors.email && <small className="ah-err">{errors.email}</small>}
            </label>
            <label>
              <span className="ah-sr">Project of Interest</span>
              <select
                name="project"
                value={formProject}
                onChange={(e) => setFormProject(e.target.value)}
                aria-label="Project of Interest"
              >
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
                name="message"
                rows="3"
                placeholder="Your Message (Optional)"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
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
        {children}
      </div>
    </section>
  );
}

export function PageHero({ eyebrow, title, sub, img, imgAlt, children }) {
  return (
    <section className="ah-hero ahp-page-hero">
      <div className="ah-wrap">
        <div className={"ahp-hero-in" + (img ? "" : " no-img")}>
          <div className="ahp-hero-text">
            {eyebrow && <p className="ah-hero-eyebrow">{eyebrow}</p>}
            <h1>{title}</h1>
            {sub && <p className="ah-lede">{sub}</p>}
            {children}
          </div>
          {img && (
            <figure className="ah-hero-img ahp-hero-img">
              <img src={img} alt={imgAlt || ""} fetchPriority="high" width="900" height="560" />
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------- Eldeco-structure additions (Arihant maroon style) ----------

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}

export function AnchorBtn({ to, className = "ah-btn lg", children }) {
  return (
    <a
      className={className}
      href={"#" + to}
      onClick={(e) => {
        e.preventDefault();
        scrollToId(to);
      }}
    >
      {children}
    </a>
  );
}

// Dark maroon stats band under the hero (Eldeco stats strip pattern).
export function AhStatsStrip({ items }) {
  return (
    <section className="ahp-stats-strip" aria-label="Key numbers">
      <div className="ah-wrap ahp-stats-in">
        {items.map(([value, label]) => (
          <div className="ahp-stat" key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// Maroon feature strip (Eldeco landing pattern): short trust points.
export function AhFeatureStrip({ items }) {
  return (
    <section className="ahp-feature-strip" aria-label="Highlights">
      <div className="ah-wrap ahp-feature-in">
        {items.map(([title, sub]) => (
          <div className="ahp-feature" key={title}>
            <span className="ahp-feature-ic" aria-hidden="true">✦</span>
            <div>
              <b>{title}</b>
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AhCtaBand({ title, sub, btnLabel = "Request a Call Back →", to = "enquire" }) {
  return (
    <section className="ah-section" style={{ paddingTop: 0 }} aria-label="Call to action">
      <div className="ah-wrap">
        <div className="ahp-cta-band">
          <div>
            <h2>{title}</h2>
            <p>{sub}</p>
          </div>
          <AnchorBtn to={to} className="ah-btn gold lg">{btnLabel}</AnchorBtn>
        </div>
      </div>
    </section>
  );
}

// Compact lead form card — used as the sticky Overview form and the
// Book Site Visit form (with date) on project pages, and beside FAQs
// on location pages. Same EmailJS pipeline + WhatsApp fallback.
export function AhLeadCard({
  project = null,
  variant = "sticky",
  source = "page enquiry",
  configOptions = [],
  heading,
  sub,
}) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: "", phone: "", email: "", config: "", date: "", message: "", consent: false,
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const book = variant === "book";
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(form.name)) errs.name = "Please enter your name.";
    if (!validPhone(form.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = "Enter a valid email address.";
    if (book && !form.date) errs.date = "Please pick a preferred visit date.";
    if (book && form.date && form.date < new Date().toISOString().slice(0, 10))
      errs.date = "Please pick today or a future date.";
    if (!form.consent) errs.consent = "Please tick the consent box so we can contact you.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const projectName = project ? project.name : "General enquiry";
    const bits = [
      book ? "Site visit request" : "Enquiry",
      form.config ? "Configuration: " + form.config : "",
      book && form.date ? "Preferred date: " + form.date : "",
      form.message.trim(),
      form.email.trim() ? "(Email: " + form.email.trim() + ")" : "",
      "[" + source + ", consent given]",
    ].filter(Boolean);
    setSending(true);
    const sent = await submitLead(
      {
        name: form.name.trim(),
        phone: form.phone.trim(),
        project: projectName,
        message: bits.join(" "),
        _subject: (book ? "Site visit — " : "New Arihant enquiry — ") + projectName,
        _template: "table",
      },
      project ? project.slug : "general",
      toast
    );
    if (sent) {
      setForm({ name: "", phone: "", email: "", config: "", date: "", message: "", consent: false });
      setErrors({});
    }
    setSending(false);
  }

  return (
    <form className="ah-form ahp-lead-card" noValidate onSubmit={onSubmit}>
      <h3>{heading || (book ? "Book Your Site Visit" : "Enquire Now")}</h3>
      <p>
        {sub ||
          (project
            ? "Price list, availability and a visit slot for " + project.name + " — straight from the channel partner desk."
            : "Share your details and our property expert will get in touch with you shortly.")}
      </p>
      <label>
        <span className="ah-sr">Your Name</span>
        <input type="text" name="name" autoComplete="name" placeholder="Your Name*"
          value={form.name} onChange={(e) => set("name", e.target.value)}
          aria-invalid={String(!!errors.name)} />
        {errors.name && <small className="ah-err">{errors.name}</small>}
      </label>
      <label>
        <span className="ah-sr">Mobile Number</span>
        <input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="Mobile Number*"
          value={form.phone} onChange={(e) => set("phone", e.target.value)}
          aria-invalid={String(!!errors.phone)} />
        {errors.phone && <small className="ah-err">{errors.phone}</small>}
      </label>
      {!book && (
        <label>
          <span className="ah-sr">Email ID (Optional)</span>
          <input type="email" name="email" autoComplete="email" placeholder="Email ID (Optional)"
            value={form.email} onChange={(e) => set("email", e.target.value)}
            aria-invalid={String(!!errors.email)} />
          {errors.email && <small className="ah-err">{errors.email}</small>}
        </label>
      )}
      {configOptions.length > 0 && (
        <label>
          <span className="ah-sr">Interested Configuration</span>
          <select name="configuration" value={form.config}
            onChange={(e) => set("config", e.target.value)} aria-label="Interested Configuration">
            <option value="">Interested Configuration</option>
            {configOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
      {book && (
        <label>
          <span className="ahp-field-label">Preferred Visit Date*</span>
          <input type="date" name="visitDate" value={form.date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => set("date", e.target.value)}
            aria-invalid={String(!!errors.date)} />
          {errors.date && <small className="ah-err">{errors.date}</small>}
        </label>
      )}
      <label>
        <span className="ah-sr">Your Message (Optional)</span>
        <textarea name="message" rows="2" placeholder="Your Message (Optional)"
          value={form.message} onChange={(e) => set("message", e.target.value)} />
      </label>
      <label className="ah-consent">
        <input type="checkbox" checked={form.consent}
          onChange={(e) => set("consent", e.target.checked)} />
        <span>
          I agree to be contacted by the authorized channel partner desk over call, SMS,
          email and WhatsApp regarding Arihant Group projects.
        </span>
      </label>
      {errors.consent && <small className="ah-err">{errors.consent}</small>}
      <button type="submit" className="ah-btn gold lg ah-submit" disabled={sending}>
        {sending ? "Sending…" : book ? "Book Site Visit →" : "Submit Enquiry →"}
      </button>
      <p className="ahp-lead-call">
        Prefer to talk?{" "}
        <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>{SITE.phoneDisplay}</a>
      </p>
    </form>
  );
}
