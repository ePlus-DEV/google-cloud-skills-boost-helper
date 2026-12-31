"""Validate the four installable ZIPs separately from Firefox review sources."""
import json
import os
from pathlib import Path
from zipfile import ZipFile

version = json.loads(Path("package.json").read_text())["version"]
if os.getenv("RELEASE_TAG", version) != version:
    raise SystemExit("Release tag and package version disagree")

output = Path(".output")
archives = list(output.glob("*.zip"))
for platform in ("chrome", "firefox", "edge", "opera", "sources"):
    matches = [path for path in archives if path.name.endswith(f"-{platform}.zip")]
    if len(matches) != 1:
        raise SystemExit(f"Expected a single {platform} ZIP")
    with ZipFile(matches[0]) as package:
        if package.testzip() is not None:
            raise SystemExit(f"Corrupt {platform} ZIP")
        for name in package.namelist():
            path = Path(name)
            if path.is_absolute() or ".." in path.parts or ".git" in path.parts:
                raise SystemExit(f"Unexpected archive path: {name}")
            if (path.name == ".env" or path.name.startswith(".env.")) and not (
                platform == "sources" and path.name == ".env.example"
            ):
                raise SystemExit(f"Environment file in {platform}: {name}")
            if platform == "sources":
                continue
            if path.suffix in {".map", ".ts", ".tsx"} or set(path.parts) & {
                "tests", "__tests__", "__mocks__", "fixtures", "node_modules"
            }:
                raise SystemExit(f"Development file in {platform}: {name}")
            if path.suffix in {".js", ".mjs", ".html", ".json"}:
                content = package.read(name)
                if any(marker in content for marker in (
                    b"arcade-dev-season-preview", b"WXT_ARCADE_SEASON_MOCK",
                    b"gap-2027-s1", b"/@vite/client", b"sourceMappingURL=data:",
                )):
                    raise SystemExit(f"Development markers in {platform}: {name}")
        if platform != "sources":
            manifest = json.loads(package.read("manifest.json"))
            if manifest["version"] != version or manifest["manifest_version"] != 3:
                raise SystemExit(f"Unexpected manifest version in {platform}")
            # GitHub release 1.3.6. Edge and Opera shipped identical Chrome ZIPs.
            baseline = json.loads(Path("scripts/permissions-1.3.6.json").read_text())
            expected = baseline["firefox" if platform == "firefox" else "chrome"]
            changed = [key for key, value in expected.items() if manifest.get(key) != value]
            if changed:
                raise SystemExit(f"Review upgrade access changes in {platform}: {changed}")
            popup = manifest["action"]["default_popup"].lstrip("/")
            if popup not in package.namelist():
                raise SystemExit(f"Missing popup in {platform}")
        print(f"{platform}: verified {len(package.namelist())} entries")

if len(archives) != 5:
    raise SystemExit("Only browser packages and Firefox review sources may be published")
