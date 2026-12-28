"""Check or update pinned AIOStreams images. Run from any directory."""
import argparse
import json
import re
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
API = "https://hub.docker.com/v2/repositories/viren070/aiostreams/tags"
STABLE = re.compile(r"v(\d+)\.(\d+)\.(\d+)$")
NIGHTLY = re.compile(r"(\d{4})\.(\d{2})\.(\d{2})\.(\d{4})-nightly$")


def version_key(tag, pattern):
    match = pattern.fullmatch(tag)
    return tuple(map(int, match.groups())) if match else ()


def fetch_tags(name):
    url = API + "?page_size=100&name=" + name
    tags = []
    for _ in range(5):
        if not url:
            break
        with urlopen(url, timeout=30) as response:
            page = json.load(response)
        tags.extend(item["name"] for item in page["results"])
        url = page.get("next")
    return tags


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    for folder, pattern in [("aiostreams", STABLE), ("aiostreams-nightly", NIGHTLY)]:
        tags = fetch_tags("v" if pattern is STABLE else "nightly")
        candidates = [tag for tag in tags if version_key(tag, pattern)]
        if not candidates:
            raise RuntimeError(f"No matching image tags for {folder}")
        latest = max(candidates, key=lambda tag: version_key(tag, pattern))
        directory = ROOT / folder
        dockerfile = directory / "Dockerfile"
        docker = dockerfile.read_text(encoding="utf-8-sig")
        match = re.search(r"FROM ghcr\.io/viren070/aiostreams:([^\s]+)", docker)
        if not match:
            raise RuntimeError(f"Image reference missing in {dockerfile}")
        current = match.group(1)
        print(f"{folder}: {current} -> {latest}")
        if version_key(latest, pattern) <= version_key(current, pattern):
            continue
        if not args.apply:
            continue
        config_file = directory / "config.yaml"
        config = config_file.read_text(encoding="utf-8-sig")
        if pattern is NIGHTLY:
            year, month, day, time = version_key(latest, pattern)
            version = f"{year}.{month}.{day:02d}{time:04d}"
        else:
            version = latest.removeprefix("v")
        config, count = re.subn(r'^version: "[^"]+"', f'version: "{version}"', config, count=1, flags=re.M)
        if count != 1:
            raise RuntimeError(f"Version missing in {config_file}")
        changelog = directory / "CHANGELOG.md"
        history = changelog.read_text(encoding="utf-8-sig")
        entry = f"## {version}\n\n- Update AIOStreams to [{latest}](https://github.com/Viren070/AIOStreams/releases/tag/{latest}).\n\n"
        if not history.startswith("# Changelog"):
            raise RuntimeError(f"Unexpected changelog format in {changelog}")
        dockerfile.write_text(docker.replace(match.group(0), match.group(0).replace(current, latest)), encoding="utf-8")
        config_file.write_text(config, encoding="utf-8")
        changelog.write_text(history.replace("# Changelog\n\n", "# Changelog\n\n" + entry, 1), encoding="utf-8")


if __name__ == "__main__":
    main()
