import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AhCtaBand,
  AhFaqs,
  AnchorBtn,
  Crumbs,
  Eyebrow,
  PageHero,
} from "../components/AhShared.jsx";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, projectBySlug, projectsByCity, waLink } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { track } from "../lib/tracking.js";
import { useToast } from "../components/Toast.jsx";

// Eldeco Contact structure in Arihant maroon style: hero, Contact
// Details panel + Tell Us Your Requirements form (12 projects +
// General, configuration, location), How Can We Help, Locations We
// Serve, FAQ + Speak With Our Team, Website Disclaimer.

const HELP = [
  ["Price Lists & Availability", "Current price list and available inventory for any of the 12 projects — every price is on request."],
  ["Site Visits", "Pick a project and a date; we confirm the slot and share the exact location pin."],
  ["Project Shortlisting", "Tell us your city, configuration and budget and we shortlist options that genuinely fit."],
  ["RERA & Booking Guidance", "RERA numbers where published, portal verification, and booking steps with the developer explained."],
];

const FAQS = [
  {
    q: "How quickly will the desk respond?",
    a: "Enquiries are emailed to our desk and we call back on the number you share. For anything urgent, call or WhatsApp " + SITE.phoneDisplay + " directly.",
  },
  {
    q: "Is this the official Arihant Group website?",
    a: "No — this is an authorized channel partner website. We help you compare projects, get price lists and book site visits; bookings are completed with the developer.",
  },
  {
    q: "Why is every price 'on request'?",
    a: "The developer publishes no price list for these projects, so we do not invent one. Send an enquiry and the desk shares the current list and availability.",
  },
  {
    q: "Can I enquire about a completed project?",
    a: "Yes. Completed-project availability is subject to resale confirmation — the desk will check current options before arranging a visit.",
  },
  {
    q: "Do you collect any payment on this website?",
    a: "No. Nothing on this site collects payment. Any booking amount is paid only through the developer's official process after you verify details.",
  },
];

function RequirementsForm({ defaultProject }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: "", phone: "", email: "", project: defaultProject || "",
    config: "", location: "", message: "", consent: false,
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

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
    const projectName = (projectBySlug(form.project) || {}).name || "General enquiry";
    const bits = [
      form.location ? "Preferred location: " + form.location : "",
      form.config ? "Configuration: " + form.config : "",
      form.message.trim() || "Please share details.",
      form.email.trim() ? "(Email: " + form.email.trim() + ")" : "",
      "[contact page requirements, consent given]",
    ].filter(Boolean);
    setSending(true);
    const sent = await submitLead(
      {
        name: form.name.trim(),
        phone: form.phone.trim(),
        project: projectName,
        message: bits.join(" "),
        _subject: "New Arihant enquiry — " + projectName,
        _template: "table",
      },
      form.project || "general",
      toast
    );
    if (sent) {
      setForm({ name: "", phone: "", email: "", project: "", config: "", location: "", message: "", consent: false });
      setErrors({});
    }
    setSending(false);
  }

  return (
    <form className="ahp-req-form" noValidate onSubmit={onSubmit}>
      <h2>Tell Us Your Requirements</h2>
      <p>Share your details and our property expert will get in touch with you shortly.</p>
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
      <label>
        <span className="ah-sr">Email ID (Optional)</span>
        <input type="email" name="email" autoComplete="email" placeholder="Email ID (Optional)"
          value={form.email} onChange={(e) => set("email", e.target.value)}
          aria-invalid={String(!!errors.email)} />
        {errors.email && <small className="ah-err">{errors.email}</small>}
      </label>
      <label>
        <span className="ah-sr">Interested Project</span>
        <select name="project" value={form.project} onChange={(e) => set("project", e.target.value)}
          aria-label="Interested Project">
          <option value="">Interested Project — General Enquiry</option>
          {PROJECTS.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} — {p.location}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="ah-sr">Preferred Location</span>
        <select name="location" value={form.location} onChange={(e) => set("location", e.target.value)}
          aria-label="Preferred Location">
          <option value="">Preferred Location</option>
          {CITIES.map((c) => (
            <option key={c.slug} value={c.name}>{c.name}</option>
          ))}
        </select>
      </label>
      <label>
        <span className="ah-sr">Configuration</span>
        <select name="configuration" value={form.config} onChange={(e) => set("config", e.target.value)}
          aria-label="Configuration">
          <option value="">Configuration</option>
          <option value="2 BHK">2 BHK</option>
          <option value="3 BHK">3 BHK</option>
          <option value="4 BHK">4 BHK</option>
          <option value="Commercial">Commercial</option>
        </select>
      </label>
      <label>
        <span className="ah-sr">Your Message (Optional)</span>
        <textarea name="message" rows="3" placeholder="Your Message (Optional)"
          value={form.message} onChange={(e) => set("message", e.target.value)} />
      </label>
      <label className="ah-consent">
        <input type="checkbox" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} />
        <span>
          I agree to be contacted by the authorized channel partner desk over call, SMS, email
          and WhatsApp regarding Arihant Group projects.
        </span>
      </label>
      {errors.consent && <small className="ah-err">{errors.consent}</small>}
      <button type="submit" className="ah-btn lg" disabled={sending} style={{ width: "100%", marginTop: 18 }}>
        {sending ? "Sending…" : "Submit Enquiry →"}
      </button>
    </form>
  );
}

export default function Contact() {
  const [searchParams] = useSearchParams();
  const pre = searchParams.get("project");
  const defaultProject = pre && projectBySlug(pre) ? pre : "";

  useEffect(() => {
    track("page_view", { view: "contact" });
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="ah-home">
      <Seo title={PAGE_SEO.contact.t} description={PAGE_SEO.contact.d} path="contact" jsonLd={jsonLd} />
      <div className="ah-wrap">
        <Crumbs trail={[["Home", "/"], ["Contact", null]]} />
      </div>

      {/* ---------- Hero ---------- */}
      <PageHero
        eyebrow="CONTACT US"
        title={
          <>
            Enquire about an <em>Arihant Group</em> project
          </>
        }
        sub="Tell us which project you're considering and how to reach you. Your enquiry is emailed to our desk — and if the email ever fails, WhatsApp opens with your enquiry ready to send, so it is never lost."
        img="/images/home-new/enquiry.webp"
        imgAlt="Arihant Group residences"
      >
        <div className="ahp-hero-ctas">
          <a
            className="ah-btn lg"
            href={"tel:+" + SITE.phoneIntl}
            onClick={() => track("call_click")}
          >
            ☎ {SITE.phoneDisplay}
          </a>
          <a
            className="ah-btn ghost lg"
            target="_blank"
            rel="noopener"
            onClick={() => track("whatsapp_click")}
            href={waLink("Hi, I'm interested in an Arihant Group project.")}
          >
            Chat on WhatsApp →
          </a>
          <AnchorBtn to="enquire" className="ah-btn ghost lg">Send an Enquiry</AnchorBtn>
        </div>
      </PageHero>

      {/* ---------- Contact details + requirements form ---------- */}
      <section className="ah-section ahp-sec" id="enquire" aria-label="Contact details and enquiry form" style={{ paddingTop: 10 }}>
        <div className="ah-wrap">
          <div className="ahp-contact-split" style={{ marginTop: 0 }}>
            <div className="ahp-contact-panel">
              <h2>Contact Details</h2>
              <p>Authorized channel partner desk for Arihant Group projects in Delhi NCR.</p>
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
                <li>
                  <b>Popular Right Now</b>
                  <span>
                    <Link to="/projects/arihant-seasons" style={{ fontSize: "1rem" }}>Arihant Seasons</Link>
                    {" · "}
                    <Link to="/projects/arihant-one" style={{ fontSize: "1rem" }}>Arihant One</Link>
                    {" · "}
                    <Link to="/projects/arihant-abode" style={{ fontSize: "1rem" }}>Arihant Abode</Link>
                  </span>
                </li>
              </ul>
            </div>
            <RequirementsForm key={defaultProject} defaultProject={defaultProject} />
          </div>
        </div>
      </section>

      {/* ---------- How can we help ---------- */}
      <section className="ah-section ah-about" aria-labelledby="help-h" style={{ paddingTop: 56 }}>
        <div className="ah-wrap">
          <Eyebrow>HOW CAN WE HELP</Eyebrow>
          <h2 className="ah-h2" id="help-h">
            Support at Every <em>Step</em>
          </h2>
          <div className="ahp-help-grid">
            {HELP.map(([heading, text]) => (
              <article className="ahp-value-card" key={heading}>
                <span className="ahp-feature-ic" aria-hidden="true">✦</span>
                <h3>{heading}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Locations we serve ---------- */}
      <section className="ah-section" aria-labelledby="loc-h">
        <div className="ah-wrap">
          <div className="ahp-loc-band">
            <Eyebrow>LOCATIONS WE SERVE</Eyebrow>
            <h2 className="ah-h2" id="loc-h">
              Arihant Group Projects Across <em style={{ color: "#f2cd7e" }}>Delhi NCR</em>
            </h2>
            <p className="ah-sub">{PROJECTS.length} projects across {CITIES.length} cities — price on request.</p>
            <div className="ah-grid3" style={{ gridTemplateColumns: "repeat(4,minmax(0,1fr))" }}>
              {CITIES.map((c) => (
                <article className="ah-loc-card" key={c.slug}>
                  <img src={c.img} alt={"Arihant Group projects in " + c.name} loading="lazy" decoding="async" width="640" height="360" />
                  <div>
                    <h3>{c.name}</h3>
                    <p>
                      {projectsByCity(c.slug).length} project
                      {projectsByCity(c.slug).length === 1 ? "" : "s"} · Price on Request
                    </p>
                    <Link className="ah-btn" to={"/projects-in-" + c.slug}>
                      Explore {c.name} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FAQ + Speak with our team ---------- */}
      <section className="ah-section ah-about ahp-sec" id="faq" aria-labelledby="contact-faq-h" style={{ paddingTop: 56 }}>
        <div className="ah-wrap">
          <div className="ahp-two-col">
            <div>
              <Eyebrow left>GOOD TO KNOW</Eyebrow>
              <h2 className="ah-h2 left" id="contact-faq-h">
                Frequently Asked <em>Questions</em>
              </h2>
              <AhFaqs faqs={FAQS} />
            </div>
            <div>
              <div className="ahp-still-card" style={{ marginTop: 0 }}>
                <h3>Speak With Our Team</h3>
                <p>
                  Prefer a conversation? Call or WhatsApp the channel partner desk for price
                  lists, availability and site visits across all {PROJECTS.length} projects.
                </p>
                <div className="ahp-hero-ctas" style={{ marginTop: 0 }}>
                  <a className="ah-btn gold" href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>
                    ☎ {SITE.phoneDisplay}
                  </a>
                  <a
                    className="ah-btn light"
                    href={waLink("Hi, I'm interested in an Arihant Group project.")}
                    target="_blank"
                    rel="noopener"
                    onClick={() => track("whatsapp_click")}
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
              <div className="ahp-disclaimer-card">
                <h3>Website Disclaimer</h3>
                <p>
                  This website is owned and operated by an authorized channel partner of Arihant
                  Group (Arihant Buildcon Pvt. Ltd.) and is not the official website of Arihant
                  Group (arihantbuildcon.com). Project names, images and details are shown for
                  information only; please verify the latest information, availability and RERA
                  registration on the official project pages or the developer's official website
                  before booking.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AhCtaBand
        title="Not sure which project to choose?"
        sub="Share your budget, preferred location and timeline — our team will help you find the right Arihant home."
        btnLabel="Get Expert Assistance →"
        to="enquire"
      />
    </div>
  );
}
