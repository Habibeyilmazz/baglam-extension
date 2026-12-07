#!/bin/zsh
set -eu
base="$(cd "$(dirname "$0")/.." && pwd)"
if [[ -d /Applications/Xcode.app/Contents/Developer ]]; then
  export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi
if xcrun --find safari-web-extension-packager >/dev/null 2>&1; then
  packager=safari-web-extension-packager
elif xcrun --find safari-web-extension-converter >/dev/null 2>&1; then
  packager=safari-web-extension-converter
else
  print 'Safari kalıcı uygulama paketi için tam Xcode gerekiyor (Command Line Tools yeterli değil).'
  print 'Xcode kurmadan: Safari → Ayarlar → Geliştirici → Geçici Uzantı Ekle ile extension klasörünü seç.'
  print 'Ayrıntılar: README.md'
  exit 1
fi
xcrun "$packager" "$base/extension" --project-location "$base/safari-project" --app-name Baglam --bundle-identifier "${BAGLAM_BUNDLE_IDENTIFIER:-io.github.baglam.extension}" --macos-only --no-open
print "Xcode projesi hazır: $base/safari-project"
print 'Projeyi Xcode’da aç; Signing & Capabilities bölümünde kendi takımını seç ve macOS hedefini çalıştır.'
