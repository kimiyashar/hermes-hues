# Hermes Hues

Find the right Hermes Desktop window by color before you read a single word.

Two independent, unofficial plugins. **Window Color** adds a color wheel, a black-to-white brightness slider, hex input, lighter message bubbles and shared presets. **Session title above composer** repeats the chat name above the message box. Install both for a matching caption.

## Install

1. [Download the source ZIP](https://github.com/kimiyashar/hermes-hues/archive/refs/heads/main.zip) and unzip it. Review both `plugin.js` files before installing: desktop plugins run inside the app.
2. Copy the `window-color` and `composer-caption` folders into `~/.hermes/desktop-plugins/` (create it if needed). For a custom profile use its own Hermes home. Back up existing folders with those names first.
3. Open Hermes Desktop. If the rainbow button isn't visible, use **Reload desktop plugins** in the command palette and check Settings → Plugins.

Click the rainbow button, pick a color and choose **Apply**. **+** saves a swatch immediately, even if you cancel the preview. **Edit** removes saved colors. **Reset** clears the window tint, not your presets.

The tint follows the window, not individual chat IDs. It survives reloads but may disappear when you close the window. Presets use local storage shared between windows on the same app origin. No telemetry or network calls from these plugins. The caption reads rendered titles. Disable either plugin in Settings or remove its folder to uninstall.

## Development

Plain JavaScript modules, no build. Requires Hermes Desktop with composer contribution slots and `useComposerSession`. Developed on macOS. Changes to Hermes markup may affect colors or title detection.

From the repository root, with Python and Playwright installed:

```sh
python3 -m playwright install chromium
python3 tests/colors.py
```

This runs the picker logic in two Chromium pages with a minimal host stub. Check title changes and actual composer layout in Hermes Desktop separately.

MIT licensed. Independent project, not affiliated with Nous Research.
