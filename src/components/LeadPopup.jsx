import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config.js";
import { blogBySlug } from "../data/blogs.js";
import { LANDINGS, landingMatches } from "../data/landingPages.js";
import { PROJECTS, projectBySlug } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { useToast } from "./Toast.jsx";

// Minimalist lead popup (user order 19 Dec 2026) — photo on top, short
// heading, Project + Name + Mobile only, small consent, one maroon
// CTA, close button, small call/WhatsApp links. Appears once per
// session, ~5 seconds after landing on any page (home, projects,
// project detail, city, blogs, about, contact). The project dropdown
// is preselected with the page's project on project/blog pages and
// defaults to General Enquiry elsewhere; the selected project name is
// always submitted with the enquiry. Photo/heading follow the
// selection. Submits through the same lead pipeline as every other
// form (EmailJS first, WhatsApp fallback).
const SEEN_KEY = "leadpop-seen";

function eligible(pathname) {
  if (pathname === "/") return true;
  if (pathname === "/projects") return true;
  if (/^\/projects\/[a-z0-9-]+$/.test(pathname)) return true;
  if (/^\/projects-in-[a-z-]+$/.test(pathname)) return true;
  if (LANDINGS.some((l) => pathname === "/" + l.slug)) return true;
  if (pathname === "/blogs") return true;
  if (/^\/blogs\/[a-z0-9-]+$/.test(pathname)) return true;
  if (pathname === "/about") return true;
  if (pathname === "/contact") return true;
  return false;
}

export default function LeadPopup() {
  const { pathname } = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState("");
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const slugMatch = pathname.match(/^\/projects\/([a-z0-9-]+)$/);
  const blogMatch = pathname.match(/^\/blogs\/([a-z0-9-]+)$/);
  const blogProject = blogMatch ? (blogBySlug(blogMatch[1]) || {}).projectSlug : null;
  const landing = LANDINGS.find((l) => pathname === "/" + l.slug);
  const landingProject = landing ? landingMatches(landing)[0] || null : null;
  const urlProject = slugMatch
    ? projectBySlug(slugMatch[1])
    : blogProject
      ? projectBySlug(blogProject)
      : landingProject;
  const selProject = projectBySlug(project) || urlProject;
  const heroImg = (selProject && selProject.hero) || (PROJECTS[0] && PROJECTS[0].hero) || "";
  const heading = selProject ? selProject.name : "Arihant Group Projects";
  const sub = selProject
    ? selProject.location + " · Price on Request"
    : "Get price details & book a site visit.";

  useEffect(() => {
    if (!eligible(pathname)) return;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch (e) {}
    if (seen) return;
    const t = setTimeout(() => {
      setProject(urlProject ? urlProject.slug : "general");
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch (e) {}
    }, 5000);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(name)) errs.name = "Please enter your name.";
    if (!validPhone(phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (!consent) errs.consent = "Please tick the consent box so we can contact you.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const chosen = projectBySlug(project);
    const projectName = chosen ? chosen.name : "General enquiry";
    const source =
      pathname === "/"
        ? "homepage popup"
        : blogMatch
          ? "blog popup (" + pathname + ")"
          : slugMatch
            ? "project page popup (" + pathname + ")"
            : pathname.replace(/^\//, "") + " page popup";
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      project: projectName,
      message:
        "Project: " + projectName + ". Enquiry via " + source +
        ". Consent: Yes — call/SMS/email/WhatsApp.",
      _subject: "New enquiry (popup) — " + projectName,
      _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, chosen ? chosen.slug : "general", toast);
    setSending(false);
    if (sent) setOpen(false);
  }

  return (
    <div className="leadpop-overlay" onClick={() => setOpen(false)} role="presentation">
      <div className="leadpop-wrap leadpop-v2 leadpop-min">
        <button type="button" className="leadpop-close" aria-label="Close popup" onClick={() => setOpen(false)}>
          ×
        </button>
        {heroImg && (
          <div className="leadpop-media" aria-hidden="true">
            <img src={heroImg} alt="" />
          </div>
        )}
        <form
          className="enquiry leadpop-form"
          noValidate
          onSubmit={onSubmit}
          role="dialog"
          aria-modal="true"
          aria-label="Enquire now"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="serif">{heading}</h2>
          <p className="leadpop-sub">{sub}</p>
          <label>
            Project of Interest
            <select name="project" value={project} onChange={(e) => setProject(e.target.value)}>
              {PROJECTS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — {p.location}
                </option>
              ))}
              <option value="general">General Enquiry — help me choose</option>
            </select>
          </label>
          <label>
            Your Name
            <input
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              aria-invalid={String(!!errors.name)}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && (
              <span className="field-err" data-err="name">
                {errors.name}
              </span>
            )}
          </label>
          <label>
            Mobile Number
            <span className="leadpop-phone">
              <span className="leadpop-cc">+91</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                placeholder="10-digit mobile number"
                value={phone}
                aria-invalid={String(!!errors.phone)}
                onChange={(e) => setPhone(e.target.value)}
              />
            </span>
            {errors.phone && (
              <span className="field-err" data-err="phone">
                {errors.phone}
              </span>
            )}
          </label>
          <label className="leadpop-consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I agree to be contacted on call / WhatsApp about this enquiry.</span>
          </label>
          {errors.consent && (
            <span className="field-err" data-err="consent">
              {errors.consent}
            </span>
          )}
          <button className="leadpop-submit" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Request a Call Back"}
          </button>
          <p className="fineprint leadpop-links">
            <a href={"tel:+" + SITE.phoneIntl} data-track="call_click">
              Call {SITE.phoneDisplay}
            </a>
            <span aria-hidden="true"> · </span>
            <a
              href={"https://wa.me/" + SITE.whatsapp}
              target="_blank"
              rel="noreferrer"
              data-track="whatsapp_click"
            >
              WhatsApp
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
