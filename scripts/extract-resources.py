import argparse
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree

parser = argparse.ArgumentParser()
parser.add_argument("root", type=Path)
args = parser.parse_args()
output = Path("codex-workspace/resource-extraction")
output.mkdir(parents=True, exist_ok=True)
inventory = []
for path in sorted(args.root.rglob("*")):
    if not path.is_file() or {"codex-workspace", ".git", "__pycache__"} & set(path.parts):
        continue
    relative = str(path.relative_to(args.root))
    record = {"filename": relative, "bytes": path.stat().st_size}
    try:
        suffix = path.suffix.lower()
        if suffix == ".pdf":
            content = subprocess.run(["pdftotext", "-layout", str(path), "-"], check=True, capture_output=True, text=True, timeout=60).stdout
        elif suffix in {".docx", ".pptx"}:
            with ZipFile(path) as archive:
                names = ["word/document.xml"] if suffix == ".docx" else sorted(n for n in archive.namelist() if n.startswith("ppt/slides/slide") and n.endswith(".xml"))
                content = "\n".join(" ".join(e.text or "" for e in ElementTree.fromstring(archive.read(n)).iter() if e.tag.endswith("}t")) for n in names)
        elif suffix in {".txt", ".md", ".html"}:
            content = path.read_text(errors="replace")
        else:
            inventory.append({**record, "status": "inventory only"})
            continue
        target = output / (relative + ".txt")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content)
        inventory.append({**record, "status": "extracted" if len(content.strip()) > 100 else "needs review", "characters": len(content)})
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        inventory.append({**record, "status": type(error).__name__})
(output / "inventory.json").write_text(json.dumps(inventory, indent=2))
print(f"Inventoried {len(inventory)} resources. Private extracts saved in {output}.")
