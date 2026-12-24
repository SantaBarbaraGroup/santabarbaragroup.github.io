#!/usr/bin/env python3
"""Turn the Markdown files in posts/ into web pages, and list them on the main page.

Run it after adding or changing a post:  python3 build.py
It needs pandoc (https://pandoc.org).
"""
import datetime, html, json, pathlib, re, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
NEEDED = ("title", "date", "authors", "tags", "summary")


def read(path):
    """Split a post into its details (the lines between the two ---) and its text."""
    parts = re.match(r"---\n(.*?)\n---\n(.*)", path.read_text(encoding="utf-8"), re.S)
    if not parts:
        sys.exit(f"{path.name}: the details between two --- lines are missing at the top.")
    post = {}
    for line in parts[1].splitlines():
        if line.strip():
            key, _, value = line.partition(":")
            post[key.strip()] = value.strip()
    missing = [k for k in NEEDED if not post.get(k)]
    if missing:
        sys.exit(f"{path.name}: please add {', '.join(missing)}.")
    try:
        day = datetime.date.fromisoformat(post["date"])
    except ValueError:
        sys.exit(f"{path.name}: write the date like 2026-12-24.")
    post.update(slug=path.stem, text=parts[2], day=f"{day:%B} {day.day}, {day.year}",
                tags=[t.strip() for t in post["tags"].split(",") if t.strip()])
    return post


def picture(slug):
    """The drawing on the card: posts/<name>.svg, or a .png or .jpg."""
    svg = ROOT / "posts" / f"{slug}.svg"
    if svg.exists():
        return svg.read_text(encoding="utf-8").strip()
    for kind in ("png", "jpg"):
        if (ROOT / "posts" / f"{slug}.{kind}").exists():
            return f'<img src="posts/{slug}.{kind}" alt="">'
    return ""


def page(post, template):
    body = subprocess.run(["pandoc", "-f", "markdown", "-t", "html5", "--mathml", "--no-highlight"],
                          input=post["text"], capture_output=True, text=True, encoding="utf-8", check=True).stdout
    body = re.sub(r"(<section class=\"footnotes\"[^>]*>)\s*<hr ?/?>", r"\1\n<h2>References</h2>", body)
    # Browsers ignore upright letters written one by one, so join names such as ReLU into one piece.
    body = re.sub(r'<mstyle mathvariant="normal">((?:<mi>[^<]*</mi>)+)</mstyle>',
                  lambda m: '<mi mathvariant="normal">' + re.sub(r"</?mi>", "", m[1]) + "</mi>", body)
    safe = html.escape
    byline = f"{safe(post['authors'])}, {post['day']}."
    if post.get("note"):
        byline += " " + safe(post["note"])
    byline += "<br>Tags: " + safe(", ".join(post["tags"]))
    values = dict(title=safe(post["title"]), summary=safe(post["summary"]), byline=byline, body=body)
    return re.sub(r"\{(title|summary|byline|body)\}", lambda m: values[m[1]], template)


def fill(text, name, content):
    """Replace what is between <!-- name --> and <!-- /name -->."""
    new, n = re.subn(rf"(<!-- {name} -->\n).*?(<!-- /{name} -->)", lambda m: m[1] + content + m[2], text, flags=re.S)
    if n != 1:
        sys.exit(f"index.html: the {name} markers are missing.")
    return new


def main():
    posts = [read(p) for p in sorted((ROOT / "posts").glob("*.md"))]
    posts.sort(key=lambda p: p["date"], reverse=True)
    template = (ROOT / "posts" / "template.html").read_text(encoding="utf-8")
    pages = {p["slug"]: page(p, template) for p in posts}
    # Everything in research/ is made here, so pages of removed posts go too.
    out = ROOT / "research"
    if out.exists():
        shutil.rmtree(out)
    for slug, text in pages.items():
        (out / slug).mkdir(parents=True)
        (out / slug / "index.html").write_text(text, encoding="utf-8")
    listed = [dict(url=f"research/{p['slug']}/", title=html.escape(p["title"]), date=p["date"], sum=html.escape(p["summary"]),
                   tags=[html.escape(t) for t in p["tags"]], pic=picture(p["slug"])) for p in posts]
    data = json.dumps(listed, ensure_ascii=False, indent=1).replace("</", "<\\/")
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    index = fill(index, "posts", f'<script type="application/json" id="posts">\n{data}\n</script>\n')
    latest = f'<p id="latest">New Reading: <a href="{listed[0]["url"]}">{listed[0]["title"]}</a></p>\n' if listed else ""
    (ROOT / "index.html").write_text(fill(index, "latest", latest), encoding="utf-8")
    print(f"Built {len(posts)} post{'' if len(posts) == 1 else 's'}: " + ", ".join(p["slug"] for p in posts))


if __name__ == "__main__":
    main()
