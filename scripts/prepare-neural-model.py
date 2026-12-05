import hashlib
import json
import shutil
import subprocess
import tarfile
import urllib.request
from pathlib import Path

root = Path("codex-workspace/neural-model")
model = root / "onnx-community/Kokoro-82M-v1.0-ONNX"
(model / "onnx").mkdir(parents=True, exist_ok=True)
archive = root / "kokoro-q8-shards-1.0.0.tgz"
if not archive.exists():
    subprocess.run(["npm", "pack", "kokoro-q8-shards@1.0.0", "--pack-destination", str(root)], check=True)
target = model / "onnx/model_quantized.onnx"
expected = "fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478"
with tarfile.open(archive) as bundle, target.open("wb") as output:
    for index in range(6):
        with bundle.extractfile(f"package/kokoro-q8.part{index}.bin") as part:
            shutil.copyfileobj(part, output)
with target.open("rb") as file:
    if hashlib.file_digest(file, "sha256").hexdigest() != expected:
        target.unlink()
        raise ValueError("Model checksum mismatch")
base = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/"
for name in ["config.json", "tokenizer.json", "tokenizer_config.json"]:
    with urllib.request.urlopen(base + name, timeout=60) as response:
        data = response.read()
    json.loads(data)
    (model / name).write_bytes(data)
print("Verified Kokoro model prepared for local audio generation.")
