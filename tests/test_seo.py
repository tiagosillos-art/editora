from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit
from xml.etree import ElementTree
import unittest


ROOT = Path(__file__).resolve().parents[1]
DOMAIN = (ROOT / "CNAME").read_text(encoding="utf-8").strip()
BASE = f"https://{DOMAIN}"


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = set()
        self.canonicals = []
        self.promotions = []
        self.robots = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        values = dict(attributes)
        for name in ("href", "src"):
            if values.get(name):
                self.links.append(values[name])
        if identifier := values.get("id"):
            self.ids.add(identifier)
        if tag == "link" and values.get("rel") == "canonical":
            self.canonicals.append(values["href"])
        if tag == "meta" and values.get("name") == "robots":
            self.robots.append(values["content"])
        if tag == "a" and "promo-slide" in values.get("class", "").split():
            self.promotions.append(values)


class PublishedSiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.home = Document(ROOT / "index.html")
        cls.books = {f"/livros/{p.parent.name}/": Document(p)
                     for p in ROOT.glob("livros/*/index.html")}

    def test_library_has_an_indexable_page_for_each_book(self):
        sitemap = ElementTree.parse(ROOT / "sitemap.xml")
        urls = [entry.text for entry in sitemap.findall(".//{*}loc")]
        self.assertEqual(len(urls), len(set(urls)))
        self.assertIn(BASE + "/", urls)
        self.assertEqual(self.home.canonicals, [BASE + "/"])
        linked_books = {link for link in self.home.links if link.startswith("/livros/")}
        self.assertEqual(linked_books, set(self.books))
        for route, book in self.books.items():
            with self.subTest(route=route):
                self.assertIn(BASE + route, urls)
                self.assertEqual(book.canonicals, [BASE + route])
                self.assertFalse(any("noindex" in flags for flags in book.robots))

    def test_preview_layout_has_no_links_back_to_old_site(self):
        legacy = {"tiagosillos.art.br", "www.tiagosillos.art.br", "tiagosillos-art.github.io"}
        for route, document in {"/": self.home, **self.books}.items():
            for ref in document.links:
                url = urlsplit(ref)
                with self.subTest(route=route, ref=ref):
                    self.assertNotIn(url.netloc, legacy)
                    if url.netloc and url.netloc != DOMAIN:
                        continue
                    if url.path.startswith("/") or not url.path:
                        path = ROOT / unquote((url.path or route).lstrip("/"))
                    else:
                        path = ROOT / route.lstrip("/") / unquote(url.path)
                    if path.is_dir():
                        path /= "index.html"
                    self.assertTrue(path.is_file())
                    if url.fragment:
                        self.assertIn(unquote(url.fragment), Document(path).ids)

    def test_carousel_keeps_distinct_affiliate_links(self):
        promotions = Document(ROOT / "vitrine.js").promotions
        self.assertEqual(len(promotions), 8)
        for page in [self.home, *self.books.values()]:
            self.assertTrue(any(ref.endswith("vitrine.js") for ref in page.links))
        self.assertEqual(sum("hidden" not in ad for ad in promotions), 1)
        self.assertEqual(len({urlsplit(ad["href"]).path for ad in promotions}), len(promotions))
        for ad in promotions:
            url = urlsplit(ad["href"])
            self.assertEqual(url.netloc, "www.amazon.com.br")
            self.assertEqual(parse_qs(url.query)["tag"], ["tiagosillosar-20"])
            self.assertIn("sponsored", ad["rel"].split())


if __name__ == "__main__":
    unittest.main()
