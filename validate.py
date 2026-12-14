from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parent
VOID = set("area base br col embed hr img input link meta param source track wbr".split())


class SiteCheck(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.ids = set()
        self.links = []
        self.errors = []
        self.tags = set()
        self.doctype = False

    def handle_decl(self, decl):
        if decl.lower() == "doctype html":
            self.doctype = True

    def handle_starttag(self, tag, attrs):
        self.check_tag(tag, attrs)
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.check_tag(tag, attrs)

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f"Unexpected closing tag: {tag} at line {self.getpos()[0]}")
        else:
            self.stack.pop()

    def check_tag(self, tag, attrs):
        self.tags.add(tag)
        a = dict(attrs)
        if len(a) != len(attrs):
            self.errors.append(f"Duplicate attributes on {tag}")
        if "id" in a:
            if not a["id"] or a["id"] in self.ids:
                self.errors.append(f"Empty or duplicate ID: {a['id']}")
            self.ids.add(a["id"])
        if tag == "img" and "alt" not in a:
            self.errors.append("Image missing alt attribute")
        for attr in ("src", "href"):
            if a.get(attr):
                self.links.append(a[attr])

    def check_links(self):
        for link in self.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            if not url.path:
                if url.fragment and unquote(url.fragment) not in self.ids:
                    self.errors.append(f"Missing anchor: {link}")
                continue
            target = ROOT / unquote(url.path)
            if not target.is_file():
                self.errors.append(f"Missing local file: {link}")


def main():
    parser = SiteCheck()
    parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    parser.close()
    if parser.stack:
        parser.errors.append("Unclosed tags: " + ", ".join(parser.stack))
    if not parser.doctype or not {"html", "head", "title", "body"} <= parser.tags:
        parser.errors.append("Missing HTML document structure")
    parser.check_links()
    for name in ("style.css", "script.js"):
        if not (ROOT / name).is_file():
            parser.errors.append(f"Missing file: {name}")
    if parser.errors:
        for error in parser.errors:
            print(error)
        sys.exit(1)
    print(f"HTML check passed: structure, {len(parser.ids)} unique IDs, {len(parser.links)} references and local assets")


if __name__ == "__main__":
    main()
