"""Build the MTH026 asset manifest from its entry page and material files."""
import argparse
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import urlsplit


class CourseAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = {"calculus.html"}
        self.manifests = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "script" and attributes.get("src"):
            self.add(attributes["src"])
            return
        if tag != "link" or attributes.get("rel") not in {"stylesheet", "icon", "apple-touch-icon", "manifest"}:
            return
        path = self.add(attributes["href"])
        if attributes["rel"] == "manifest":
            self.manifests.add(path)

    def add(self, url):
        parsed = urlsplit(url)
        path = Path(parsed.path)
        if parsed.scheme or parsed.netloc or path.is_absolute() or ".." in path.parts or not path.parts:
            raise ValueError(f"Course assets must be relative to MTH026: {url}")
        name = path.as_posix()
        if name != "offline-assets.js":
            self.paths.add(name)
        return name


def digest_file(root, name):
    path = root / name
    with path.open("rb") as stream:
        checksum = sha256()
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
    return {"url": name, "size": path.stat().st_size, "sha256": checksum.hexdigest()}


def version(files):
    return sha256(json.dumps(files, sort_keys=True, separators=(",", ":")).encode()).hexdigest()[:20]


def build(root):
    course = CourseAssets()
    course.feed((root / "calculus.html").read_text(encoding="utf-8"))
    for name in course.manifests:
        manifest = json.loads((root / name).read_text(encoding="utf-8"))
        for icon in manifest.get("icons", []):
            course.add(icon["src"])
    core = [digest_file(root, name) for name in sorted(course.paths)]
    sources = [
        digest_file(root, path.relative_to(root).as_posix())
        for path in sorted((root / "materials").rglob("*"))
        if path.is_file() and not path.name.startswith(".")
    ]
    if not sources:
        raise ValueError("MTH026 offline needs material files")
    manifest = {
        "version": version([*core, digest_file(root, "calculus-sw.js")]),
        "materialVersion": version(sources),
        "core": core,
        "materials": [{"url": item["url"], "size": item["size"]} for item in sources],
        "bytes": sum(item["size"] for item in sources),
    }
    return "globalThis.CalculusOfflineAssets = " + json.dumps(manifest, separators=(",", ":")) + ";\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    content = build(args.root)
    output = args.root / "offline-assets.js"
    if args.check:
        if output.read_text(encoding="utf-8") != content:
            parser.exit(1, "Regenerate offline-assets.js with scripts/build-calculus-offline.py\n")
    else:
        output.write_text(content, encoding="utf-8")


if __name__ == "__main__":
    main()
