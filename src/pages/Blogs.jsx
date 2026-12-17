import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { BLOGS, blogBySlug } from "../data/blogs.js";
import { projectBySlug } from "../data/projects.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";

// Renders [label](/internal) and [label](https://external) inline links.
function rich(text) {
  const parts = String(text).split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    if (m[2].startsWith("/")) {
      return (
        <Link key={i} to={m[2]}>
          {m[1]}
        </Link>
      );
    }
    return (
      <a key={i} href={m[2]} target="_blank" rel="noopener">
        {m[1]}
      </a>
    );
  });
}

export function Blogs() {
  useEffect(() => {
    track("page_view", { view: "blogs" });
  }, []);
  return (
    <div className="wrap">
      <Seo
        title="Arihant Group Blog — Project Guides & Buyer Updates | Authorized Channel Partner"
        description="Guides to Arihant Group projects in Greater Noida, Ghaziabad, Noida and Faridabad — locations, configurations, amenities and RERA details to check before booking."
        path="blogs"
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Blogs</span>
      </nav>
      <section className="block" style={{ paddingTop: 18 }} aria-labelledby="blogs-title">
        <h1 id="blogs-title" style={{ fontSize: "clamp(2rem,4.5vw,3rem)" }}>
          Arihant Group Blog
        </h1>
        <p style={{ maxWidth: "75ch" }}>
          Project guides and buyer updates from the authorized channel partner desk — locations,
          configurations, amenities and the RERA details worth checking before you book.
        </p>
        <div className="grid" style={{ marginTop: 28 }}>
          {BLOGS.map((b) => (
            <article className="card" key={b.slug}>
              <Link className="card-media" to={"/blogs/" + b.slug} aria-label={b.title}>
                <img src={b.image} alt={b.imageAlt} loading="lazy" decoding="async" />
              </Link>
              <div className="card-body">
                <p className="card-loc">
                  {b.dateLabel} · {b.readMins} min read
                </p>
                <h3>
                  <Link to={"/blogs/" + b.slug}>{b.title}</Link>
                </h3>
                <p className="card-desc">{b.excerpt}</p>
                <div className="card-foot">
                  <span className="card-conf">Read the guide</span>
                  <span aria-hidden="true">→</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const blog = blogBySlug(slug);
  useEffect(() => {
    if (blog) track("page_view", { view: "blog", slug: blog.slug });
  }, [blog]);
  if (!blog) return <NotFound />;
  const project = blog.projectSlug ? projectBySlug(blog.projectSlug) : null;
  const url = SITE.url + "/blogs/" + blog.slug;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.metaDesc,
        image: SITE.url + blog.image,
        datePublished: blog.date,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: SITE.name },
        publisher: { "@type": "Organization", name: SITE.name },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
          { "@type": "ListItem", position: 2, name: "Blogs", item: SITE.url + "/blogs" },
          { "@type": "ListItem", position: 3, name: blog.title, item: url },
        ],
      },
      ...(blog.faqs && blog.faqs.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: blog.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
                },
              })),
            },
          ]
        : []),
    ],
  };
  return (
    <div className="wrap">
      <Seo
        title={blog.metaTitle}
        description={blog.metaDesc}
        path={"blogs/" + blog.slug}
        image={blog.image}
        jsonLd={jsonLd}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link to="/blogs">Blogs</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{project ? project.name : "Blog"}</span>
      </nav>
      <article className="blog-post">
        <h1>{blog.title}</h1>
        <p className="blog-meta">
          {blog.dateLabel} · {blog.readMins} min read · Arihant Group — Authorized Channel Partner
        </p>
        {blog.blocks.map((b, i) => {
          if (b.t === "img")
            return (
              <figure className="blog-fig" key={i}>
                <img src={b.src} alt={b.alt} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            );
          if (b.t === "h2") return <h2 key={i}>{rich(b.x)}</h2>;
          if (b.t === "h3") return <h3 key={i}>{rich(b.x)}</h3>;
          if (b.t === "ul")
            return (
              <ul key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>{rich(item)}</li>
                ))}
              </ul>
            );
          return <p key={i}>{rich(b.x)}</p>;
        })}
        {blog.faqs && blog.faqs.length > 0 && (
          <section aria-labelledby="blog-faq-h">
            <h2 id="blog-faq-h">Frequently Asked Questions</h2>
            {blog.faqs.map((f, i) => (
              <div key={i}>
                <h3>
                  {i + 1}. {f.q}
                </h3>
                <p>{rich(f.a)}</p>
              </div>
            ))}
          </section>
        )}
        <div className="blog-cta">
          <p>
            <b>Price on Request.</b> For the current price list, availability and a site visit,
            call or WhatsApp the channel partner desk on{" "}
            <a href={"tel:+" + SITE.phoneIntl}>{SITE.phoneDisplay}</a>.
          </p>
          <p>
            {project && (
              <>
                <Link className="btn" to={"/projects/" + project.slug}>
                  Explore {project.name}
                </Link>{" "}
              </>
            )}
            <Link className="btn ghost" to="/contact">
              Contact &amp; enquire
            </Link>
          </p>
        </div>
      </article>
    </div>
  );
}
