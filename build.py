#!/usr/bin/env python3
"""Build bookmarks.js (the website data file) from a Chrome bookmarks export.

Usage:
    python build.py [path/to/bookmarks.html]

What it does:
  1. Reads the newest bookmarks*.html export in this folder.
  2. Sorts every bookmark into the categories listed in topics.py
     (the URL -> category map lives in url_categories.py).
  3. Adds the "suggested" similar sites from topics.py to each category.
  4. Writes bookmarks.js, which the website reads.

Run this again after you export fresh bookmarks from Chrome,
or after you change topics.py.
"""

import json
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

from topics import CATEGORIES
from url_categories import URL_CATEGORY

HERE = Path(__file__).resolve().parent
OUT_FILE = HERE / "bookmarks.js"
MAX_ICON_CHARS = 8000
FALLBACK_CATEGORY = "Misc & Personal"


class Node:
    def __init__(self, name):
        self.name = name
        self.folders = []
        self.links = []


class BookmarksParser(HTMLParser):
    """Parse the Netscape bookmark file format that Chrome exports."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("Bookmarks")
        self.stack = [self.root]
        self.pending_folder = None
        self.mode = None
        self.buf = []
        self.attrs = {}
        self.last_link = None

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag == "dl":
            # A <DL> holds the children of the folder named just before it.
            self.stack.append(self.pending_folder or self.stack[-1])
            self.pending_folder = None
        elif tag == "h3":
            self.mode, self.buf = "h3", []
        elif tag == "a":
            self.mode, self.buf = "a", []
            self.attrs = {k.lower(): (v or "") for k, v in attrs}
        elif tag == "dd":
            self.mode, self.buf = "dd", []

    def handle_data(self, data):
        if self.mode:
            self.buf.append(data)

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == "dl":
            if len(self.stack) > 1:
                self.stack.pop()
        elif tag == "h3" and self.mode == "h3":
            name = " ".join("".join(self.buf).split()) or "Untitled folder"
            folder = Node(name)
            self.stack[-1].folders.append(folder)
            self.pending_folder = folder
            self.mode = None
        elif tag == "a" and self.mode == "a":
            title = " ".join("".join(self.buf).split()) or self.attrs.get("href", "")
            link = {
                "title": title,
                "url": self.attrs.get("href", "").strip(),
                "icon": clean_icon(self.attrs.get("icon", "")),
            }
            self.stack[-1].links.append(link)
            self.last_link = link
            self.mode = None
        elif tag == "dd" and self.mode == "dd":
            desc = " ".join("".join(self.buf).split())
            if desc and self.last_link is not None:
                self.last_link["desc"] = desc
            self.mode = None


def clean_icon(value):
    value = value.strip()
    if value.startswith("data:image/") and len(value) <= MAX_ICON_CHARS:
        return value
    return None


def flatten_toolbar(root):
    """Promote the items inside 'Bookmarks bar' so the tree starts at real folders."""
    result = []
    for folder in root.folders:
        if folder.name.lower() == "bookmarks bar":
            if folder.links:
                keep = Node(folder.name)
                keep.links = folder.links
                result.append(keep)
            result.extend(folder.folders)
        else:
            result.append(folder)
    return result


def collect_links(folders, extra):
    """All links in export order: folder links first, then their subfolders."""
    result = []

    def walk(node):
        result.extend(node.links)
        for child in node.folders:
            walk(child)

    for folder in folders:
        walk(folder)
    result.extend(extra)
    return result


def find_source(argv):
    if len(argv) > 1:
        source = Path(argv[1])
        if not source.is_absolute():
            source = HERE / source
        return source
    candidates = sorted(
        HERE.glob("bookmarks*.html"), key=lambda p: p.stat().st_mtime, reverse=True
    )
    if not candidates:
        sys.exit("No bookmarks*.html file found in this folder.")
    return candidates[0]


def main():
    source = find_source(sys.argv)
    if not source.exists():
        sys.exit(f"File not found: {source}")

    parser = BookmarksParser()
    parser.feed(source.read_text(encoding="utf-8", errors="replace"))
    parser.close()

    tree = flatten_toolbar(parser.root)
    all_links = collect_links(tree, parser.root.links)

    names = [category["name"] for category in CATEGORIES]
    buckets = {name: [] for name in names}
    seen = set()
    duplicates = 0
    skipped = []
    unknown = []

    for link in all_links:
        url = link["url"].strip()
        if urlparse(url).scheme.lower() not in ("http", "https"):
            skipped.append(link)
            continue

        category = URL_CATEGORY.get(url)
        if category is None:
            category = URL_CATEGORY.get(url.rstrip("/")) or URL_CATEGORY.get(url.rstrip("/") + "/")
        if category not in buckets:
            category = FALLBACK_CATEGORY
            unknown.append(link)

        if url in seen:
            duplicates += 1
            continue
        seen.add(url)

        item = {"title": link["title"], "url": url}
        if link.get("icon"):
            item["icon"] = link["icon"]
        if link.get("desc"):
            item["desc"] = link["desc"]
        buckets[category].append(item)

    suggested_total = 0
    for category in CATEGORIES:
        for title, url in category.get("suggested", []):
            url = url.strip()
            if url in seen:
                continue
            seen.add(url)
            buckets[category["name"]].append({"title": title, "url": url, "suggested": True})
            suggested_total += 1

    folders = []
    for index, category in enumerate(CATEGORIES):
        links = buckets[category["name"]]
        if not links:
            continue
        folders.append({
            "id": index + 1,
            "name": category["name"],
            "about": category.get("about", ""),
            "total": len(links),
            "suggested": sum(1 for link in links if link.get("suggested")),
            "folders": [],
            "links": links,
        })

    data = {
        "title": "Bookmarks",
        "source": source.name,
        "built": date.today().isoformat(),
        "folders": folders,
        "otherLinks": [],
        "totalLinks": sum(folder["total"] for folder in folders),
        "totalFolders": len(folders),
    }

    OUT_FILE.write_text(
        "// Generated by build.py from " + source.name + ". Do not edit by hand.\n"
        "window.BOOKMARKS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )

    own_links = data["totalLinks"] - suggested_total
    print(f"Source:        {source.name}")
    print(f"Categories:    {len(folders)}")
    print(f"Your links:    {own_links} (all {len(all_links) - len(skipped)} web links kept, {duplicates} exact duplicates merged)")
    print(f"Suggested:     {suggested_total}")
    print(f"Total links:   {data['totalLinks']}")
    if skipped:
        print(f"Left out (not web pages): {len(skipped)}")
        for link in skipped:
            print(f"  - {link['title']}  ({link['url'][:60]})")
    if unknown:
        print(f"New links with no category yet ({len(unknown)}) - added to {FALLBACK_CATEGORY}:")
        for link in unknown:
            print(f"  - {link['title']}  ({link['url'][:70]})")
    for folder in folders:
        print(f"  {folder['name']}: {folder['total']} links ({folder['suggested']} suggested)")
    print(f"Wrote:         {OUT_FILE.name} ({OUT_FILE.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
