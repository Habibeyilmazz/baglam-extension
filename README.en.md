# Bağlam · English–Turkish vocabulary notebook

Translate an unfamiliar English word and save it with the sentence, source, video timestamp, and your own note. Keep different encounters with the same word together. The interface is in Turkish.

[Download the latest release](https://github.com/Habibeyilmazz/baglam-extension/releases/latest) · [Türkçe](README.md) · [Privacy policy, in Turkish](PRIVACY.md) · [MIT license](LICENSE)

## Chrome

1. Download and extract `baglam-extension-v….zip` from Releases.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Pin Bağlam from the extensions menu.

If you cloned this repository, load the `extension/` folder. Keep the installed folder in place. To update, replace the files there, reload the extension, and refresh the website. Do not uninstall the extension to update it.

## Use

Open the toolbar popup, type a word, and press Enter. You can also select a word and use the right-click menu. Add a sentence or note under **Cümle ve not ekle**, then click **Sözlüğüme kaydet** to save. Without a Turkish meaning, Save translates the word first. The ↗ button opens a detached window, with a tab fallback where unsupported.

Accessible YouTube captions and video timestamps can be captured. There is no audio recording or transcription. PDF viewers and protected players may prevent text capture; manual word lookup remains available.

Search and edit your dictionary, mark words as learned, export a JSON backup, or export Markdown for Obsidian. Chrome and Safari have separate storage; transfer your dictionary with JSON export/import.

## Safari for macOS

Standard Manifest V3 resources and an Xcode packaging helper are included. **Safari has not been tested end to end.** Recent Safari versions can temporarily load a folder or ZIP through Settings → Developer → Add Temporary Extension. Apple removes temporary extensions after 24 hours or when Safari quits, so export a backup first.

For an app project, install full Xcode and run `zsh scripts/safari.command`. Open the generated project and configure signing for your own team. See Apple's [installation guide](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension) and the [Turkish README](README.md) for details.

## Data and translation

Vocabulary and notes stay in browser-local storage. Translation text is sent to the third-party MyMemory service. Sentences are sent only when their translation button is clicked. Page titles, source URLs, and personal notes are not added to translation requests. Disable online translation in settings to enter meanings manually.

MyMemory has quotas and a 500-byte request limit; translation quality varies. Export a backup before removing the extension or a browser profile. In-page panels use open Shadow DOM and are not a secure place to enter sensitive information.

## Development

Run the 29 offline unit/regression tests with Node 22 or 24:

```sh
node --test tests/*.test.cjs
```

For the optional real Chromium extension integration test, run `npm install`, `npx playwright install chromium`, then `npm run test:browser`. That test has not been run successfully in the original sandboxed development environment. UI flows were inspected in Chrome through a local test bridge.

Build the unsigned extension ZIP with `python3 scripts/package.py`. Output and a SHA-256 checksum are written to `dist/`. No build step, Node installation, API key, or account is required for ordinary use.
