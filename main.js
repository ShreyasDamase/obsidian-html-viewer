/* HTML Read and Edit
 * Open .html / .htm files inside Obsidian: a rendered page to read, the code to edit.
 *
 * Two ways to show the files (Settings -> HTML Read and Edit -> "Open HTML files with"):
 *  - "note":   Obsidian's own note editor. Reading view shows the page, Editing view
 *              shows the code in Obsidian's editor (Source mode).
 *  - "custom": a dedicated HTML tab. Preview shows the page, the pencil button switches
 *              to a plain code box that saves as you type.
 * In both, ![[file.html]] inside a note shows the page inline, and so does a ```html-preview code block.
 */
const { Plugin, PluginSettingTab, Setting, MarkdownView, FileView, Notice, setIcon } = require('obsidian');

const VIEW_TYPE = 'html-read-edit-view';
const EXTENSIONS = ['html', 'htm'];
const isHtml = (p) => /\.html?$/i.test(p || '');

const DEFAULT_SETTINGS = {
  viewMode: 'note',      // 'note' | 'custom'
  openIn: 'preview',     // 'preview' | 'source'
  allowScripts: true,
  embedHeight: 600,
};

// Relative links (images, .css, .js next to the file) resolve against the file's own folder.
function baseFor(app, path) {
  const f = app.vault.getAbstractFileByPath(path);
  if (!f) return '';
  const url = app.vault.getResourcePath(f).split('?')[0];
  return url.slice(0, url.lastIndexOf('/') + 1);
}
// With a <base> tag, a link like href="#section" would point at the folder and blank the frame.
// This small script makes in-page links scroll instead (only runs when scripts are allowed).
const ANCHOR_FIX = '<script>document.addEventListener("click",function(e){'
  + 'var a=e.target&&e.target.closest?e.target.closest(\'a[href^="#"]\'):null;if(!a)return;e.preventDefault();'
  + 'var id=decodeURIComponent(a.getAttribute("href").slice(1));'
  + 'var t=id?(document.getElementById(id)||document.getElementsByName(id)[0]):null;'
  + 'if(t){t.scrollIntoView({block:"start"});}else if(!id){window.scrollTo(0,0);}},true);</script>';

function withBase(html, base) {
  let inject = ANCHOR_FIX;
  if (base && !/<base\s/i.test(html)) inject = '<base href="' + base + '">' + inject;
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + inject) : inject + html;
}

// Going from Editing back to Reading view, Obsidian scrolls to the line you were on in the code.
// The page is one frame at the top and every later line sits below it, so that scroll lands past
// the page and the view shows empty space. Never let the Reading view scroll past the page's bottom.
function keepPageInView(view) {
  if (!view.hasClass('html-read-edit-page')) return;
  const frame = view.querySelector('.html-read-edit-page-frame');
  if (!frame) { if (view.scrollTop > 0) view.scrollTop = 0; return; }
  const bottom = frame.getBoundingClientRect().bottom - view.getBoundingClientRect().top + view.scrollTop;
  const max = Math.max(0, Math.ceil(bottom - view.clientHeight));
  if (view.scrollTop > max) view.scrollTop = max;
}


/* ---------- "custom" mode: a dedicated view for HTML files ---------- */

class HtmlFileView extends FileView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.navigation = true;
    this.mode = plugin.settings.openIn;
    this.saveTimer = null;
  }
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return this.file ? this.file.basename : 'HTML'; }
  getIcon() { return 'globe'; }

  async onOpen() {
    this.contentEl.addClass('html-read-edit-view');
    this.frame = this.plugin.createFrame(this.contentEl, 'html-read-edit-frame');

    this.editor = this.contentEl.createEl('textarea', { cls: 'html-read-edit-source' });
    this.editor.spellcheck = false;
    this.editor.addEventListener('input', () => this.queueSave());
    this.editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {            // keep Tab inside the editor, two spaces
        e.preventDefault();
        const t = this.editor, s = t.selectionStart;
        t.value = t.value.slice(0, s) + '  ' + t.value.slice(t.selectionEnd);
        t.selectionStart = t.selectionEnd = s + 2;
        this.queueSave();
      }
    });

    this.toggleBtn = this.addAction('pencil', 'Edit source', () => this.toggleMode());
    this.setMode(this.mode);
  }

  async onLoadFile(file) { await this.render(file); }
  async onUnloadFile() { await this.flushSave(); this.frame.srcdoc = ''; }
  async onClose() { await this.flushSave(); }

  toggleMode() { this.setMode(this.mode === 'preview' ? 'source' : 'preview'); }

  async setMode(mode) {
    if (mode === 'preview') {
      await this.flushSave();
      this.frame.srcdoc = withBase(this.editor.value, this.file ? baseFor(this.app, this.file.path) : '');
    }
    this.mode = mode;
    this.frame.toggleClass('html-read-edit-hidden', mode !== 'preview');
    this.editor.toggleClass('html-read-edit-hidden', mode !== 'source');
    setIcon(this.toggleBtn, mode === 'preview' ? 'pencil' : 'book-open');
    this.toggleBtn.setAttribute('aria-label', mode === 'preview' ? 'Edit source' : 'Show preview');
    if (mode === 'source') this.editor.focus();
  }

  async render(file) {
    if (!this.frame || !file) return;
    const text = await this.app.vault.read(file);
    this.frame.srcdoc = withBase(text, baseFor(this.app, file.path));
    if (this.editor.value !== text && this.editor.ownerDocument.activeElement !== this.editor) {
      this.editor.value = text;
      this.lastSaved = text;
    }
  }

  queueSave() {
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => this.flushSave(), 600);
  }
  async flushSave() {
    window.clearTimeout(this.saveTimer);
    this.saveTimer = null;
    if (this.file && this.editor && this.lastSaved !== undefined && this.editor.value !== this.lastSaved) {
      const text = this.editor.value;
      this.lastSaved = text;
      await this.app.vault.process(this.file, () => text);
    }
  }
}


/* ---------- the plugin ---------- */

module.exports = class HtmlReadEditPlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new HtmlReadEditSettingTab(this.app, this));

    // A ```html-preview code block in a note shows its code as a page. Plain ```html blocks stay code.
    this.registerMarkdownCodeBlockProcessor('html-preview', (source, el, ctx) => {
      const frame = this.createEmbedFrame(el);
      frame.srcdoc = withBase(source, baseFor(this.app, ctx.sourcePath));   // relative links: the note's folder
    });

    if (this.settings.viewMode === 'custom') this.setupCustomMode();
    else this.setupNoteMode();
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }

  // Embedded pages take their height from the settings.
  createEmbedFrame(parent) {
    const frame = this.createFrame(parent, 'html-read-edit-embed');
    frame.setCssProps({ '--html-read-edit-embed-height': this.settings.embedHeight + 'px' });
    return frame;
  }

  sandbox() {
    return this.settings.allowScripts
      ? 'allow-scripts allow-popups allow-popups-to-escape-sandbox'
      : 'allow-popups allow-popups-to-escape-sandbox';
  }

  createFrame(parent, cls) {
    const frame = parent.createEl('iframe', { cls });
    frame.setAttribute('sandbox', this.sandbox());
    return frame;
  }

  // Register each extension on its own, so one that another plugin already handles
  // does not stop this plugin from loading.
  registerHtmlExtensions(viewType) {
    const failed = [];
    for (const ext of EXTENSIONS) {
      try { this.registerExtensions([ext], viewType); } catch (e) { failed.push('.' + ext); }
    }
    if (failed.length) {
      new Notice('HTML Read and Edit: ' + failed.join(', ') + ' is already handled by another plugin. Turn that plugin off and reload.');
    }
  }


  /* "note" mode: .html files open in Obsidian's note view. */
  setupNoteMode() {
    this.registerHtmlExtensions('markdown');
    const pageViews = new WeakSet();   // Reading views that already keep their page in view

    // Reading view (and ![[file.html]] embeds): replace the markdown rendering with the real page.
    this.registerMarkdownPostProcessor((el, ctx) => {
      if (!isHtml(ctx.sourcePath)) return;
      const info = ctx.getSectionInfo(el);
      if (!info) return;
      el.empty();
      if (info.lineStart !== 0) return;     // the first section shows the whole page, the rest stay empty
      const embedded = !!el.closest('.markdown-embed');
      const frame = embedded ? this.createEmbedFrame(el) : this.createFrame(el, 'html-read-edit-page-frame');
      frame.srcdoc = withBase(info.text, baseFor(this.app, ctx.sourcePath));   // info.text is the whole file
      if (!embedded) {
        window.setTimeout(() => {
          const view = el.closest('.markdown-preview-view');
          if (!view) return;
          view.addClass('html-read-edit-page');
          if (pageViews.has(view)) return;
          pageViews.add(view);
          this.registerDomEvent(view, 'scroll', () => keepPageInView(view));
        }, 0);
      }
    });

    // A tab reuses its Reading view for the next file: a note opened after an .html file
    // must get its normal layout back.
    const resetNoteViews = () => {
      this.app.workspace.getLeavesOfType('markdown').forEach((leaf) => {
        const view = leaf.view;
        if (!(view instanceof MarkdownView) || !view.file || isHtml(view.file.path)) return;
        const preview = view.previewMode.containerEl.querySelector(':scope > .markdown-preview-view');
        if (preview) preview.removeClass('html-read-edit-page');
      });
    };
    this.registerEvent(this.app.workspace.on('file-open', resetNoteViews));
    this.registerEvent(this.app.workspace.on('layout-change', resetNoteViews));

    // Open .html files in the chosen view; Editing always shows the raw code (Source mode).
    this.registerEvent(this.app.workspace.on('file-open', (file) => {
      if (!file || !isHtml(file.path)) return;
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || !view.file || view.file.path !== file.path) return;
      const st = view.getState();
      const want = this.settings.openIn === 'source' ? { mode: 'source', source: true } : { mode: 'preview' };
      try { view.setState(Object.assign({}, st, want), { history: false }); } catch (e) { /* ignore */ }
    }));
    const forceSource = () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || !view.file || !isHtml(view.file.path)) return;
      const st = view.getState();
      if (st.mode === 'source' && !st.source) {
        try { view.setState(Object.assign({}, st, { source: true }), { history: false }); } catch (e) { /* ignore */ }
      }
    };
    this.registerEvent(this.app.workspace.on('layout-change', forceSource));
    this.registerEvent(this.app.workspace.on('active-leaf-change', forceSource));
  }

  /* "custom" mode: .html files open in this plugin's own view. */
  setupCustomMode() {
    this.registerView(VIEW_TYPE, (leaf) => new HtmlFileView(leaf, this));
    this.registerHtmlExtensions(VIEW_TYPE);

    this.addCommand({
      id: 'toggle-preview-source',
      name: 'Toggle preview / source',
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(HtmlFileView);
        if (!view) return false;
        if (!checking) view.toggleMode();
        return true;
      },
    });

    // Reload the preview when the file changes on disk or in the vault.
    this.registerEvent(this.app.vault.on('modify', (file) => {
      this.app.workspace.getLeavesOfType(VIEW_TYPE).forEach((leaf) => {
        const view = leaf.view;
        if (view instanceof HtmlFileView && view.file && view.file.path === file.path) view.render(file);
      });
    }));

    // ![[file.html]] inside a note shows the page inline.
    this.registerMarkdownPostProcessor((el, ctx) => {
      el.querySelectorAll('.internal-embed').forEach(async (embed) => {
        const src = embed.getAttribute('src');
        if (!src) return;
        const path = src.split('#')[0];
        if (!isHtml(path)) return;
        const file = this.app.metadataCache.getFirstLinkpathDest(path, ctx.sourcePath);
        if (!file) return;
        const html = await this.app.vault.cachedRead(file);
        embed.empty();
        embed.removeClass('is-unresolved');
        const frame = this.createEmbedFrame(embed);
        frame.srcdoc = withBase(html, baseFor(this.app, file.path));
      });
    });
  }
};


/* ---------- settings ---------- */

class HtmlReadEditSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const s = this.plugin.settings;
    containerEl.empty();

    new Setting(containerEl)
      .setName('Open HTML files with')
      .setDesc('Note editor: HTML files behave like notes. Reading view shows the page, Editing view shows the code in Obsidian\'s editor. '
        + 'HTML view: a separate tab with a page preview and a plain code box that saves as you type. Takes effect after reloading Obsidian.')
      .addDropdown((d) => d
        .addOption('note', 'Note editor')
        .addOption('custom', 'HTML view')
        .setValue(s.viewMode)
        .onChange(async (v) => {
          s.viewMode = v;
          await this.plugin.saveSettings();
          new Notice('HTML Read and Edit: reload Obsidian, or turn the plugin off and on, to apply.');
        }));

    new Setting(containerEl)
      .setName('Open files in')
      .setDesc('What you see first when you open an HTML file.')
      .addDropdown((d) => d
        .addOption('preview', 'Rendered page')
        .addOption('source', 'Code')
        .setValue(s.openIn)
        .onChange(async (v) => { s.openIn = v; await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Run scripts in pages')
      .setDesc('Let JavaScript inside HTML files run. Pages always run in a sandbox and cannot reach your vault. Reopen files to apply.')
      .addToggle((t) => t
        .setValue(s.allowScripts)
        .onChange(async (v) => { s.allowScripts = v; await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Embed height')
      .setDesc('Height in pixels of a page shown in a note with ![[file.html]] or an html-preview code block. Reopen notes to apply.')
      .addText((t) => t
        .setPlaceholder(String(DEFAULT_SETTINGS.embedHeight))
        .setValue(String(s.embedHeight))
        .onChange(async (v) => {
          const n = parseInt(v, 10);
          if (!Number.isFinite(n) || n < 100 || n > 5000) return;
          s.embedHeight = n;
          await this.plugin.saveSettings();
        }));
  }
}
