# HTML Read & Edit

Open `.html` and `.htm` files right inside your vault. Read the rendered page, edit the code, and embed pages in your notes.

## Features

- HTML files show up in the file explorer and open with one click.
- **Read:** the page is drawn in a sandboxed frame, with its styles, images and (optionally) scripts. Images, CSS and JS files next to the HTML file load too.
- **Edit:** switch to the code with the pencil button.
- **Embed:** `![[page.html]]` inside a note shows the page inline.

## Settings

| Setting | What it does |
| --- | --- |
| Open HTML files with | **Note editor** (default): HTML files behave like notes. Reading view shows the page, Editing view shows the code in Obsidian's own editor. **HTML view**: a separate tab with a page preview and a plain code box that saves as you type, plus a *Toggle preview / source* command. |
| Open files in | Show the rendered page or the code first. |
| Run scripts in pages | Let JavaScript in HTML files run (on by default). Pages always run in a sandbox and cannot reach your vault. |
| Embed height | Height in pixels of `![[page.html]]` embeds (default 600). |

## Install

**From Community plugins** (once it is published): Settings → Community plugins → Browse → search "HTML Read & Edit".

**By hand:** download `main.js`, `manifest.json` and `styles.css` from the latest release into `<vault>/.obsidian/plugins/html-read-edit/`, then switch the plugin on under Settings → Community plugins.

Only one plugin can handle `.html` files at a time. If another HTML plugin is on, turn it off.

## Security

HTML pages are shown in a sandboxed iframe. They cannot read your vault or call Obsidian. Turn off *Run scripts in pages* for files you don't trust.

## License

MIT
