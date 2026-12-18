import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AhProjectCard, Eyebrow } from "../components/AhShared.jsx";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { PROJECTS } from "../data/projects.js";
import { track } from "../lib/tracking.js";

export default function NotFound() {
  useEffect(() => {
    track("page_view", { view: "notfound" });
  }, []);
  const popular = PROJECTS.slice(0, 3);
  return (
    <div className="ah-home">
      <Seo title={PAGE_SEO.notfound.t} description={PAGE_SEO.notfound.d} path="404" />
      <section className="ah-hero">
        <div className="ah-wrap ahp-404">
          <p className="ahp-code" aria-hidden="true">
            404
          </p>
          <h1>This address doesn’t exist — yet</h1>
          <p>
            The page you’re looking for may have moved, or the link has a typo. The projects,
            however, are very real.
          </p>
          <div className="ahp-hero-ctas">
            <Link className="ah-btn lg" to="/projects">
              Browse all projects
            </Link>
            <Link className="ah-btn ghost lg" to="/">
              Back to home
            </Link>
            <Link className="ah-btn ghost lg" to="/contact">
              Contact &amp; enquire
            </Link>
          </div>
        </div>
      </section>
      <section className="ah-section" aria-labelledby="ahp-404-popular">
        <div className="ah-wrap">
          <Eyebrow>POPULAR RIGHT NOW</Eyebrow>
          <h2 className="ah-h2" id="ahp-404-popular">
            Start With These <em>Projects</em>
          </h2>
          <div className="ah-grid3">
            {popular.map((p) => (
              <AhProjectCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
