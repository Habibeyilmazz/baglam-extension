"""Build a source-only, unsigned WebExtension ZIP. No signing keys or profiles."""
import hashlib
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
extension = root / 'extension'
manifest = json.loads((extension / 'manifest.json').read_text())
version = manifest['version']
target = root / 'dist'
target.mkdir(exist_ok=True)
archive = target / f'baglam-extension-v{version}.zip'
files = sorted(p for p in extension.iterdir() if p.is_file() and p.suffix in {'.js', '.css', '.html', '.json'})
files += sorted(extension / name for name in set(manifest['icons'].values()))
required = [manifest['background']['service_worker'], manifest['action']['default_popup'], manifest['options_ui']['page']]
for name in required:
    assert (extension / name).is_file(), f'Missing extension resource: {name}'
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as bundle:
    for file in files:
        assert file.is_file() and not file.is_symlink(), f'Invalid package file: {file.name}'
        bundle.write(file, file.relative_to(extension))
    bundle.write(root / 'LICENSE', 'LICENSE')
with zipfile.ZipFile(archive) as bundle:
    assert bundle.testzip() is None
    assert not any(name.endswith(('.pem', '.key', '.crx')) for name in bundle.namelist())
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
(target / 'SHA256SUMS.txt').write_text(f'{digest}  {archive.name}\n')
print(f'Built {archive.name}: {len(files) + 1} files, {archive.stat().st_size} bytes')
