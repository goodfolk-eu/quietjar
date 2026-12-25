"""Counts websites that link to Buy Me a Coffee or Ko-fi, from free public data.

  python3 -I scripts/research/coffee-buttons.py archive            HTTP Archive counts
  python3 -I scripts/research/coffee-buttons.py graph  <work-dir>  linking domains (7.5 GB download)
  python3 -I scripts/research/coffee-buttons.py sample <work-dir>  home pages of 900 random domains
  python3 -I scripts/research/coffee-buttons.py tally  <work-dir>  estimates and kinds of sites

The work dir ends up holding domain names, so keep it outside the repo. The labels
file is keyed by position in the seeded sample and names no site.
"""

import gzip
import html
import json
import math
import random
import re
import subprocess
import sys
import urllib.parse
from bisect import bisect_left, bisect_right
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPORT_API = "https://cdn.httparchive.org/v1/adoption"
COMMON_CRAWL = "https://data.commoncrawl.org/"
GRAPH = "projects/hyperlinkgraph/cc-main-2026-oct-nov-dec/domain/cc-main-2026-oct-nov-dec-domain"
CRAWLS = ["CC-MAIN-2026-51", "CC-MAIN-2026-47", "CC-MAIN-2026-43"]
# Domain names are reversed in the graph. coff.ee is Buy Me a Coffee's short link.
BMC, KOFI = 1, 2
TARGETS = {"com.buymeacoffee": BMC, "ee.coff": BMC, "com.ko-fi": KOFI}
SAMPLE_SIZE = 900
SEED = 20261225
CHUNK = 1 << 24
LABELS = Path(__file__).with_name("coffee-buttons-labels.txt")
KINDS = {
    "T": "Software, apps and online tools",
    "B": "Blogs, guides and online magazines",
    "M": "Music, podcasts, radio and film",
    "G": "Gaming",
    "A": "Art, comics, photography and crafts",
    "W": "Authors and poets",
    "C": "Communities, causes and education",
    "S": "Businesses and services",
    "O": "Other or unclear",
}


def curl(url, *args):
    command = ["curl", "-sf", "--retry", "4", *args, url]
    return subprocess.run(command, capture_output=True, check=True).stdout


def download(url, path):
    if not path.exists():
        part = path.with_suffix(".part")
        curl(url, "-C", "-", "-o", str(part))
        part.rename(path)


def archive():
    def adoption(technology, start="latest", geo="ALL", rank="ALL"):
        query = {"technology": technology, "geo": geo, "rank": rank, "start": start}
        rows = json.loads(curl(f"{REPORT_API}?{urllib.parse.urlencode(query)}"))
        return sorted((r["date"], r["technology"], r["adoption"]) for r in rows)

    names = "Buy me a coffee,Ko-fi,ALL"
    for rank in ["ALL", "Top 10M", "Top 1M", "Top 100k", "Top 10k", "Top 1k"]:
        print("rank", rank, *adoption(names, rank=rank), sep="\n  ")
    uk = "United Kingdom of Great Britain and Northern Ireland"
    for geo in ["United States of America", uk, "Canada", "Germany", "France", "India", "Netherlands"]:
        print("geo", geo, *adoption(names, geo=geo), sep="\n  ")
    print("history", *adoption(names, start="2021-07-01"), sep="\n  ")


def lines(path):
    """Yields blocks of whole lines from a gzip file."""
    process = subprocess.Popen(["gzip", "-dc", str(path)], stdout=subprocess.PIPE)
    rest = b""
    while chunk := process.stdout.read(CHUNK):
        block, newline, tail = (rest + chunk).rpartition(b"\n")
        rest = tail
        yield block + newline


def graph(work):
    vertices, edges = work / "vertices.txt.gz", work / "edges.txt.gz"
    with ThreadPoolExecutor() as pool:
        for name, path in [("vertices", vertices), ("edges", edges)]:
            pool.submit(download, f"{COMMON_CRAWL}{GRAPH}-{name}.txt.gz", path)

    ids = {}
    for block in lines(vertices):
        for name, flag in TARGETS.items():
            at = block.find(f"\t{name}\t".encode())
            if at >= 0:
                ids[int(block[block.rfind(b"\n", 0, at) + 1 : at])] = flag

    linkers = {}
    for block in lines(edges):
        for target, flag in ids.items():
            needle = f"\t{target}\n".encode()
            at = block.find(needle)
            while at >= 0:
                source = int(block[block.rfind(b"\n", 0, at) + 1 : at])
                linkers[source] = linkers.get(source, 0) | flag
                at = block.find(needle, at + 1)

    # Vertex ids are line numbers, so each block can be indexed directly.
    wanted, position, base, found = sorted(linkers), 0, 0, []
    for block in lines(vertices):
        rows = block.splitlines()
        while position < len(wanted) and wanted[position] < base + len(rows):
            vertex, name, _ = rows[wanted[position] - base].decode().split("\t")
            assert int(vertex) == wanted[position]
            if name not in TARGETS:
                found.append((name, linkers[wanted[position]]))
            position += 1
        base += len(rows)
    (work / "linkers.json").write_text(json.dumps(sorted(found)))
    print_graph(found)


def print_graph(found):
    for label, test in [
        ("Buy Me a Coffee", lambda flag: flag & BMC),
        ("Ko-fi", lambda flag: flag & KOFI),
        ("both", lambda flag: flag == BMC | KOFI),
        ("either", lambda flag: flag),
    ]:
        print("domains linking to", label, sum(1 for _, flag in found if test(flag)))


def load_index(work, crawl):
    path = work / f"{crawl}.idx"
    download(f"{COMMON_CRAWL}cc-index/collections/{crawl}/indexes/cluster.idx", path)
    rows = [line.split("\t") for line in path.read_text(errors="replace").splitlines()]
    return [row[0].split(" ")[0] for row in rows], rows


def read_range(path, offset, length):
    last = int(offset) + int(length) - 1
    return gzip.decompress(curl(COMMON_CRAWL + path, "-r", f"{offset}-{last}"))


def find_home_page(indexes, name):
    key = ",".join(name.split(".")) + ")/"
    for crawl in CRAWLS:
        keys, rows = indexes[crawl]
        capture = None
        for _, file, offset, length, *_ in rows[max(0, bisect_left(keys, key) - 1) : bisect_right(keys, key)]:
            block = read_range(f"cc-index/collections/{crawl}/indexes/{file}", offset, length)
            for line in block.decode("utf-8", "replace").splitlines():
                surt, _, record = line.split(" ", 2)
                if surt == key:
                    record = json.loads(record)
                    if record.get("status") == "200" and "html" in record.get("mime-detected", ""):
                        capture = record
        if capture:
            return capture
    return None


def inspect(indexes, name):
    capture = find_home_page(indexes, name)
    if not capture:
        return {"name": name, "archived": False}
    warc = read_range(capture["filename"], capture["offset"], capture["length"])
    page = warc.split(b"\r\n\r\n", 2)[-1].decode(capture.get("encoding") or "utf-8", "replace")

    def has(pattern):
        return bool(re.search(pattern, page, re.I))

    def text(pattern):
        match = re.search(pattern, page, re.I | re.S)
        return re.sub(r"\s+", " ", html.unescape(match[1])).strip() if match else ""

    new_tab = [tag for tag in re.findall(r"<a\b[^>]*>", page, re.I) if "_blank" in tag.lower()]
    www = has(r'href=["\']?https?://www\.buymeacoffee\.com/\w')
    bare = has(r'href=["\']?(?:https?:)?//(?:buymeacoffee\.com|coff\.ee)/\w')
    return {
        "name": name,
        "archived": True,
        "language": capture.get("languages", "")[:3],
        "title": text(r"<title[^>]*>(.*?)</title>"),
        "description": text(r'<meta[^>]+name=["\']?description["\']?[^>]+content=["\'](.*?)["\']'),
        "www": www,
        "bare": bare,
        "bmc": www or bare or has(r"cdnjs\.buymeacoffee\.com"),
        "kofi": has(r'href=["\']?(?:https?:)?//(?:www\.)?ko-fi\.com/\w') or has(r"ko-fi\.com/(?:cdn|widgets)"),
        # The rules HTTP Archive uses, applied to the HTML before scripts run.
        "bmcRule": any("www.buymeacoffee.com/" in tag for tag in new_tab)
        or has(r"cdnjs\.buymeacoffee\.com/[\d.]+"),
        "kofiRule": any("ko-fi.com/" in tag for tag in new_tab)
        or has(r"ko-fi\.com/(?:widgets|cdn/widget/Widget_2)"),
    }


def sample(work):
    population = [tuple(row) for row in json.loads((work / "linkers.json").read_text())]
    random.seed(SEED)
    names = [name for name, _ in random.sample(population, SAMPLE_SIZE)]
    with ThreadPoolExecutor(3) as pool:
        indexes = dict(zip(CRAWLS, pool.map(lambda crawl: load_index(work, crawl), CRAWLS)))

    # Common Crawl blocks fast clients with a 403. That stops the run, because a refused
    # request must not count as a site without a button.
    with ThreadPoolExecutor(4) as pool:
        pages = list(pool.map(lambda name: inspect(indexes, name), names))
    (work / "sample.json").write_text(json.dumps(pages, ensure_ascii=False, indent=1))
    print("archived home pages", sum(p["archived"] for p in pages), "of", len(pages))


def interval(hits, total, z=1.96):
    """Wilson 95% interval for a share."""
    share, scale = hits / total, 1 + z * z / total
    middle = (share + z * z / total / 2) / scale
    half = z * math.sqrt(share * (1 - share) / total + (z / total / 2) ** 2) / scale
    return middle - half, middle + half


def tally(work):
    population = json.loads((work / "linkers.json").read_text())
    pages = json.loads((work / "sample.json").read_text())
    print_graph(population)
    bmc = {i for i, p in enumerate(pages) if p.get("bmc")}
    kofi = {i for i, p in enumerate(pages) if p.get("kofi")}
    either = bmc | kofi

    for label, group in [("either", either), ("Buy Me a Coffee", bmc), ("Ko-fi", kofi)]:
        low, high = (round(share * len(population)) for share in interval(len(group), len(pages)))
        estimate = round(len(group) / len(pages) * len(population))
        print(f"on home page, {label}: {len(group)} of {len(pages)}, so {estimate} ({low} to {high})")
    print("both on home page", len(bmc & kofi))
    for label, group, rule in [("Buy Me a Coffee", bmc, "bmcRule"), ("Ko-fi", kofi, "kofiRule")]:
        print("HTTP Archive rule matches", label, sum(pages[i][rule] for i in group), "of", len(group))
    print("www links", sum(pages[i]["www"] for i in bmc), "bare links", sum(pages[i]["bare"] for i in bmc))
    print("languages", Counter(pages[i]["language"] for i in either).most_common(4))

    labels = {int(label[:-1]): label[-1] for label in LABELS.read_text().split()}
    if set(labels) != either:
        sys.exit("The labels do not match this sample. Label the new home pages first.")
    for kind, count in Counter(labels.values()).most_common():
        low, high = interval(count, len(either))
        split = f"Buy Me a Coffee {sum(labels[i] == kind for i in bmc)}, Ko-fi {sum(labels[i] == kind for i in kofi)}"
        print(f"{KINDS[kind]}: {count}, {count / len(either):.1%} ({low:.1%} to {high:.1%}), {split}")


if __name__ == "__main__":
    command, *rest = sys.argv[1:] or ["help"]
    commands = {"graph": graph, "sample": sample, "tally": tally}
    if command == "archive":
        archive()
    elif command in commands and rest:
        folder = Path(rest[0])
        folder.mkdir(parents=True, exist_ok=True)
        commands[command](folder)
    else:
        sys.exit(__doc__)
