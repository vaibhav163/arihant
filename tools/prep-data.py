#!/usr/bin/env python3
"""Arihant Group site data prep.

Reads the verified inventory (workspace/research_notes/arihant-group/inventory.json,
taken from the OFFICIAL arihantbuildcon.com CMS on 2026-11-26), downloads the
official project images, builds projects-data.json in the site schema,
generates branded placeholders if an official image fails, and prepares the
official logo, favicons, og-image and city/home imagery.

Compliance rules baked in:
- The unnamed "Coming Soon" CMS entry is EXCLUDED (no name/RERA/config).
- Arihant South Winds' RERA is forced to null: the official CMS prints
  Arihant One's UP-RERA number for this Faridabad (Haryana) project —
  a duplicate/wrong-state copy error in the builder's CMS.
- All prices are null in the inventory (the official site publishes no
  prices) -> every project renders "Price on Request".
- Completed projects carry rera null exactly as the official site prints
  (i.e. it prints none) — never filled from third-party sources.
- RERA strings are otherwise copied EXACTLY from the inventory.
"""
import io
import json
import os
import re
import sys

import requests
from PIL import Image, ImageDraw, ImageFont

WS = os.path.expanduser("~/workspace")
ROOT = os.path.join(WS, "arihant-react")
PUB = os.path.join(ROOT, "public")
INV = json.load(open(os.path.join(WS, "research_notes/arihant-group/inventory.json")))

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
BURGUNDY = (157, 66, 82)        # #9d4252 — official logo colour
DARK = (43, 18, 24)             # deep maroon-charcoal (placeholder gradient top)
DARK_LIGHT = (94, 33, 47)       # #5e212f (placeholder gradient bottom)
GOLD = (217, 169, 91)           # #d9a95b — official site accent
CREAM = (244, 237, 229)         # #f4ede5 — official site background
WHITE = (255, 255, 255)

CITY_SLUG = {"Greater Noida": "greater-noida", "Ghaziabad": "ghaziabad", "Noida": "noida", "Faridabad": "faridabad"}

LOCALITY = {
    "greater-noida": (
        "{loc} places the project in Greater Noida, a planned city known for its wide sector roads, "
        "large green reserves and township-style residential developments across Greater Noida West "
        "and the Yamuna Expressway corridor. The neighbourhood offers the everyday essentials of a "
        "growing residential district — markets, schools and healthcare within the wider Greater "
        "Noida and Noida network. Share your priorities with our desk and we will walk you through "
        "how this location works for daily life and commuting."
    ),
    "ghaziabad": (
        "{loc} places the project in one of Ghaziabad's established residential neighbourhoods "
        "along the NH-24 corridor, adjoining Delhi. Indirapuram and Crossing Republik are mature "
        "residential districts with local markets, schools, healthcare and everyday services built "
        "up over years of occupation. Share your commute and lifestyle priorities with our desk "
        "and we will help you judge how this location fits."
    ),
    "noida": (
        "{loc} places the project in Noida's expressway corridor, a planned district of corporate "
        "offices, business centres and group-housing sectors along the Noida–Greater Noida "
        "Expressway. The sector grid offers the everyday essentials of a planned city — markets, "
        "schools and services across neighbouring sectors, with the wider Delhi NCR road and metro "
        "network connecting it to the rest of the region. Talk to our desk about how this location "
        "fits your business or commute needs."
    ),
    "faridabad": (
        "{loc} places the project in Faridabad, in the Surajkund area near the Aravalli foothills — "
        "a part of NCR known for its greener, lower-density character and its hospitality and "
        "institutional landmarks. The wider Faridabad and South Delhi network provides markets, "
        "schools and healthcare for daily life. Share your priorities with our desk and we will "
        "help you judge how this location fits."
    ),
}


def slugify(name):
    s = name.lower().replace("&", " and ")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def fetch_image(url):
    r = requests.get(url, headers=UA, timeout=90)
    r.raise_for_status()
    im = Image.open(io.BytesIO(r.content))
    return im.convert("RGB")


def save_webp(im, path, max_w, quality=82):
    im = im.copy()
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=6)


def font(size, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)


def placeholder(path, project_name):
    W, H = 1600, 1000
    im = Image.new("RGB", (W, H), DARK)
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(round(DARK[i] + (DARK_LIGHT[i] - DARK[i]) * t) for i in range(3)))
    d.rectangle([(0, H - 14), (W, H)], fill=GOLD)
    d.text((W // 2, 300), "ARIHANT  GROUP", font=font(44), fill=(230, 214, 190), anchor="ma")
    words, lines, cur = project_name.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=font(92)) > W - 240 and cur:
            lines.append(cur)
            cur = w_
        else:
            cur = t
    if cur:
        lines.append(cur)
    y = 400
    for ln in lines:
        d.text((W // 2, y), ln, font=font(92), fill=WHITE, anchor="ma")
        y += 118
    d.text((W // 2, y + 36), "PHOTO COMING SOON", font=font(52), fill=(240, 205, 150), anchor="ma")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=85, method=6)


def build_project(p):
    slug = slugify(p["name"])
    city_slug = CITY_SLUG[p["city"]]
    rera = p.get("rera")
    rera_note = ""
    if p["name"] == "Arihant South Winds":
        rera = None
        rera_note = (
            "The RERA number for this project is being re-verified with the developer — the number "
            "printed in the developer's listings appears to belong to another project, so please "
            "check the registration on the Haryana RERA portal (haryanarera.gov.in) before booking."
        )
    elif not rera:
        portal = "Haryana RERA portal (haryanarera.gov.in)" if p["city"] == "Faridabad" else "UP RERA portal (up-rera.in)"
        rera_note = (
            "No RERA number is published on the official project page — please verify the registration "
            f"on the {portal} before booking."
        )
    price = p.get("price")  # always null for Arihant (official site publishes no prices)
    config = p.get("config") or ""

    status_sentence = {
        "Ongoing": "It is listed as an ongoing project on the official Arihant Group website.",
        "Completed": "It is a completed, delivered project in the official Arihant Group portfolio.",
        "Upcoming": "It is listed as an upcoming project on the official Arihant Group website.",
    }[p["status"]]

    overview_parts = [
        f"{p['name']} is a {p['type'].lower()} project by Arihant Group at {p['location']}, {p['city']}.",
        f"It offers {config}." if config else "Configuration details are available on enquiry.",
        status_sentence,
        "Pricing for this project is on request — contact our desk for the current price list "
        "and availability.",
    ]
    if rera:
        overview_parts.append(f"The project carries the RERA registration: {rera}.")
    else:
        overview_parts.append(rera_note)

    highlights = []
    if config:
        highlights.append(f"{config} by Arihant Group")
    highlights.append(f"Located at {p['location']}, {p['city']}")
    highlights.append(
        "Status: Completed / delivered (official listing)"
        if p["status"] == "Completed"
        else f"Status: {p['status']} (official listing)"
    )
    highlights.append("Price on request — enquire for the price list")
    if rera:
        highlights.append("RERA registered — registration details on this page")

    meta_desc = (
        f"{p['name']} — {p['type']} project by Arihant Group at {p['location']}, {p['city']}. "
        + (f"{config}. " if config else "")
        + "Price on request. "
        + (f"RERA: {rera}. " if rera else "RERA details on enquiry. ")
        + "Call +91 87997 56026 for details."
    )

    return {
        "slug": slug,
        "city": city_slug,
        "cityName": p["city"],
        "name": p["name"],
        "location": p["location"],
        "type": p["type"],
        "status": p["status"],
        "config": config,
        "startingPrice": price or "",
        "rera": rera or "",
        "reraNote": rera_note,
        "overview": " ".join(overview_parts),
        "locality": LOCALITY[city_slug].format(loc=p["location"]),
        "highlights": highlights,
        "amenities": [],
        "locationAdvantages": [],
        "priceHeader": [],
        "priceRows": [],
        "hero": f"/images/projects/{slug}/hero.webp",
        "gallery": [],
        "plans": [],
        "locationMap": "",
        "metaTitle": f"{p['name']}, {p['location']} | Arihant Group — Price on Request",
        "metaDesc": meta_desc,
        "sourceUrl": p["url"],
        "partial": False,
        "_images": p.get("images", []),
    }


def main():
    named = [p for p in INV if p["name"] != "Coming Soon"]
    projects = [build_project(p) for p in named]
    heroes = {}

    for proj in projects:
        slug = proj["slug"]
        folder = os.path.join(PUB, "images", "projects", slug)
        imgs = proj.pop("_images")
        if not imgs:
            placeholder(os.path.join(folder, "hero.webp"), proj["name"])
            print(f"placeholder: {slug}")
            continue
        try:
            hero_im = fetch_image(imgs[0])
        except Exception as e:
            print(f"WARN hero failed for {slug}: {e} — placeholder used")
            placeholder(os.path.join(folder, "hero.webp"), proj["name"])
            continue
        heroes[slug] = hero_im
        save_webp(hero_im, os.path.join(folder, "hero.webp"), 1680)
        gallery = []
        for i, url in enumerate(imgs[1:4], start=1):
            try:
                gim = fetch_image(url)
                save_webp(gim, os.path.join(folder, f"gallery-{i}.webp"), 1200)
                gallery.append(f"/images/projects/{slug}/gallery-{i}.webp")
            except Exception as e:
                print(f"WARN gallery {i} failed for {slug}: {e}")
        proj["gallery"] = gallery
        print(f"images ok: {slug} (hero + {len(gallery)} gallery)")

    # ---- city + home imagery (representative downloaded heroes) ----
    city_rep = {
        "greater-noida": "arihant-one",
        "ghaziabad": "arihant-ambience",
        "noida": "arihant-business-center",
        "faridabad": "arihant-south-winds",
    }
    inv_by_slug = {slugify(p["name"]): p for p in named}
    for city_slug, rep in city_rep.items():
        src = heroes.get(rep)
        if src is None:
            src = fetch_image(inv_by_slug[rep]["images"][0])
        save_webp(src, os.path.join(PUB, "images", "city", f"projects-in-{city_slug}.webp"), 1280)
    save_webp(heroes["arihant-one"], os.path.join(PUB, "images", "home", "slider-1.webp"), 1920)

    # ---- og image (1200x630 crop of a hero) ----
    og_src = heroes["arihant-one"]
    og = og_src.copy()
    target = 1200 / 630
    if og.width / og.height > target:
        nw = int(og.height * target)
        x = (og.width - nw) // 2
        og = og.crop((x, 0, x + nw, og.height))
    else:
        nh = int(og.width / target)
        y = (og.height - nh) // 2
        og = og.crop((0, y, og.width, y + nh))
    og = og.resize((1200, 630), Image.LANCZOS)
    og.save(os.path.join(PUB, "assets", "og-image.jpg"), "JPEG", quality=85)

    # ---- logo + favicons ----
    # Official logo: full lockup SVG from arihantbuildcon.com (burgundy "A"
    # mark + ARIHANT GROUP wordmark). Saved verbatim; the header/footer use
    # a transparent PNG of the "A" mark cropped from a high-res raster.
    import cairosvg

    logo_url = "https://arihantbuildcon.com/images/logo.svg"
    r = requests.get(logo_url, headers=UA, timeout=90)
    r.raise_for_status()
    with open(os.path.join(PUB, "assets", "arihant-logo.svg"), "wb") as f:
        f.write(r.content)
    full = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=r.content, output_width=680))).convert("RGBA")
    # The "A" mark is the top cluster of the lockup: split at the widest
    # fully-transparent row band between the mark and the wordmark.
    alpha = full.getchannel("A")
    rows = [
        sum(1 for x in range(0, full.width, 4) if alpha.getpixel((x, y)) > 10)
        for y in range(full.height)
    ]
    runs, start = [], None
    for y in range(int(full.height * 0.35), int(full.height * 0.8)):
        if rows[y] == 0 and start is None:
            start = y
        if rows[y] > 0 and start is not None:
            runs.append((start, y - start))
            start = None
    split = max(runs, key=lambda t: t[1])[0]
    mark = full.crop((0, 0, full.width, split))
    mark = mark.crop(mark.getchannel("A").getbbox())
    mark.save(os.path.join(PUB, "assets", "arihant-logo.png"))

    # square icon: cream mark silhouette centred on burgundy
    silhouette = Image.new("RGBA", mark.size, CREAM + (255,))
    silhouette.putalpha(mark.getchannel("A"))

    def icon(size):
        canvas = Image.new("RGBA", (size, size), BURGUNDY + (255,))
        sc = silhouette.copy()
        maxw = int(size * 0.72)
        sc.thumbnail((maxw, int(size * 0.72)), Image.LANCZOS)
        canvas.alpha_composite(sc, ((size - sc.width) // 2, (size - sc.height) // 2))
        return canvas.convert("RGB")

    icon(512).save(os.path.join(PUB, "assets", "icon-512.png"))
    icon(192).save(os.path.join(PUB, "assets", "icon-192.png"))
    icon(180).save(os.path.join(PUB, "assets", "apple-touch-icon.png"))
    icon(32).save(os.path.join(PUB, "assets", "favicon-32.png"))
    icon(16).save(os.path.join(PUB, "assets", "favicon-16.png"))
    ico = icon(256)
    ico.save(os.path.join(PUB, "assets", "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

    out = {"projects": projects}
    with open(os.path.join(ROOT, "projects-data.json"), "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    from collections import Counter
    print("projects:", len(projects), Counter(p["city"] for p in projects))


if __name__ == "__main__":
    sys.exit(main())
