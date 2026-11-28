# HTML Read & Edit

Open `.html` and `.htm` files right inside your vault. Read the rendered page, edit the code, and embed pages in your notes.

![An HTML file open in Obsidian: the rendered page in Reading view, and its code in Editing view](docs/preview.png)

*Example: an HTML report in a vault. Left: Reading view shows the page. Right: Editing view shows the code. (Illustration.)*

## How it works

![How HTML Read & Edit works](docs/how-it-works.png)

1. Obsidian normally hides `.html` and `.htm` files. The plugin registers both, so they appear in the file explorer.
2. When you open one, the page is drawn inside a sandboxed iframe. Scripts on the page can run (if allowed), but the page cannot touch your vault or Obsidian.
3. Relative links (images, CSS, JS) are pointed at the HTML file's own folder, so files saved next to it load.
4. The pencil button switches between the rendered page and the code. You choose in the settings whether the code opens in Obsidian's own editor (**Note editor**) or in a separate tab with a plain code box (**HTML view**).
5. `![[page.html]]` in a note shows the page inline.

## Features

- HTML files show up in the file explorer and open with one click.
- **Read:** the page is drawn in a sandboxed frame, with its styles, images and (optionally) scripts. Images, CSS and JS files next to the HTML file load too.
- **Edit:** switch to the code with the pencil button.
- **Embed:** `![[page.html]]` inside a note shows the page inline.

## Settings

| Setting | What it does |
| --- | --- |
| Open HTML files with | **Note editor** (default): HTML files behave like notes. Reading view shows the page, Editing view shows the code in Obsidian's own editor. **HTML view**: a separate tab with a page preview and a plain code box that saves as you type, plus a *Toggle preview / source* command. Reload Obsidian after changing this. |
| Open files in | Show the rendered page or the code first. |
| Run scripts in pages | Let JavaScript in HTML files run (on by default). Pages always run in a sandbox and cannot reach your vault. |
| Embed height | Height in pixels of `![[page.html]]` embeds (default 600). |

## Install

**From Community plugins** (once it is published): Settings → Community plugins → Browse → search "HTML Read & Edit".

**By hand:** download `main.js`, `manifest.json` and `styles.css` from the latest release into `<vault>/.obsidian/plugins/html-read-edit/`, then switch the plugin on under Settings → Community plugins.

Only one plugin can handle `.html` files at a time. If another HTML plugin is on, turn it off.

## Security, network use and privacy

- HTML pages are shown in a sandboxed iframe. They cannot read your vault or call Obsidian. Turn off *Run scripts in pages* for files you don't trust.
- The plugin itself makes no network requests and collects no data. It has no ads and no telemetry.
- An HTML page you open may load images, fonts or scripts from the internet if its own code links to them, the same as opening it in a browser.

## License

MIT
