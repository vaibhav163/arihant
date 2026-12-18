import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { AhEnquiry, AhFaqs, AhFeatureStrip, AnchorBtn, Crumbs, Eyebrow, PageHero } from "../components/AhShared.jsx";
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
    <div className="ah-home">
      <Seo
        title="Arihant Group Blog — Project Guides & Buyer Updates | Authorized Channel Partner"
        description="Guides to Arihant Group projects in Greater Noida, Ghaziabad, Noida and Faridabad — locations, configurations, amenities and RERA details to check before booking."
        path="blogs"
      />
      <div className="ah-wrap">
        <Crumbs trail={[["Home", "/"], ["Blogs", null]]} />
      </div>
      <PageHero
        eyebrow="PROJECT GUIDES & BUYER UPDATES"
        title={
          <>
            Arihant Group <em>Blog</em>
          </>
        }
        sub="Project guides and buyer updates from the authorized channel partner desk — locations, configurations, amenities and the RERA details worth checking before you book."
        img={BLOGS[0] ? BLOGS[0].image : "/images/home-new/why.webp"}
        imgAlt={BLOGS[0] ? BLOGS[0].imageAlt : "Arihant Group projects"}
      >
        <ul className="ahp-hero-stats">
          <li>
            <b>
              {BLOGS.length} guide{BLOGS.length === 1 ? "" : "s"}
            </b>
            <span>Published</span>
          </li>
          <li>
            <b>Price on Request</b>
            <span>Every Project</span>
          </li>
        </ul>
        <div className="ahp-hero-ctas">
          <AnchorBtn to="latest-guides">Read the Guides →</AnchorBtn>
          <AnchorBtn to="enquire" className="ah-btn ghost lg">Ask the Desk</AnchorBtn>
        </div>
      </PageHero>

      <AhFeatureStrip
        items={[
          ["Project Guides", "Locations, configurations and amenities explained"],
          ["RERA Details", "What to verify before you book"],
          ["Price on Request", "Current lists from the channel partner desk"],
          ["Site Visit Help", "Book a visit for any project"],
        ]}
      />

      <section className="ah-section ahp-sec" id="latest-guides" aria-labelledby="blogs-title">
        <div className="ah-wrap">
          <Eyebrow>READ BEFORE YOU BOOK</Eyebrow>
          <h2 className="ah-h2" id="blogs-title">
            Latest <em>Guides</em>
          </h2>
          {BLOGS.map((b) => (
            <article className="ahp-blog-card" key={b.slug}>
              <Link to={"/blogs/" + b.slug} aria-label={b.title}>
                <img src={b.image} alt={b.imageAlt} loading="lazy" decoding="async" width="760" height="520" />
              </Link>
              <div className="ahp-blog-card-body">
                <p className="ahp-blog-meta">
                  {b.dateLabel} · {b.readMins} min read
                </p>
                <h3>
                  <Link to={"/blogs/" + b.slug}>{b.title}</Link>
                </h3>
                <p>{b.excerpt}</p>
                <Link className="ah-btn" to={"/blogs/" + b.slug}>
                  Read the guide →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <AhEnquiry
        heading={
          <>
            Questions After <em>Reading?</em>
          </>
        }
        sub="Ask the channel partner desk for the current price list, availability and a site visit for any Arihant Group project."
        source="blogs page enquiry"
      />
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
    <div className="ah-home">
      <Seo
        title={blog.metaTitle}
        description={blog.metaDesc}
        path={"blogs/" + blog.slug}
        image={blog.image}
        jsonLd={jsonLd}
      />
      <div className="ah-wrap">
        <Crumbs
          trail={[
            ["Home", "/"],
            ["Blogs", "/blogs"],
            [project ? project.name : "Blog", null],
          ]}
        />
      </div>
      <section className="ah-section" style={{ paddingTop: 26 }}>
        <div className="ah-wrap">
          <article className="ahp-article">
            <Eyebrow left>ARIHANT GROUP BLOG</Eyebrow>
            <h1>{blog.title}</h1>
            <p className="ahp-blog-meta">
              {blog.dateLabel} · {blog.readMins} min read · Arihant Group — Authorized Channel Partner
            </p>
            {blog.blocks.map((b, i) => {
              if (b.t === "img")
                return (
                  <figure key={i}>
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
                <AhFaqs
                  faqs={blog.faqs.map((f) => ({
                    q: f.q,
                    a: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
                  }))}
                />
              </section>
            )}
            <div className="ahp-blog-cta">
              <p>
                <b>Price on Request.</b> For the current price list, availability and a site visit,
                call or WhatsApp the channel partner desk on{" "}
                <a href={"tel:+" + SITE.phoneIntl}>{SITE.phoneDisplay}</a>.
              </p>
              <div className="ahp-hero-ctas">
                {project && (
                  <Link className="ah-btn gold" to={"/projects/" + project.slug}>
                    Explore {project.name}
                  </Link>
                )}
                <Link className="ah-btn light" to="/contact">
                  Contact &amp; enquire
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <AhEnquiry
        heading={
          <>
            Enquire About <em>{project ? project.name : "Arihant Group Projects"}</em>
          </>
        }
        sub="Get the current price list, availability and a site-visit slot from the authorized channel partner desk."
        defaultProject={project ? project.slug : ""}
        source="blog post enquiry"
        img={blog.image}
        imgAlt={blog.imageAlt}
      />
    </div>
  );
}
