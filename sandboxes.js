/* ==========================================================
   RKS UseVerse — Interactive Mini-Apps & Game Sandboxes
   Exposes window.RksSandboxes { build, wire }
   ========================================================== */

(() => {
  'use strict';

  const DEFAULT_NOTE = `# Welcome to Nova Notes\n\nWrite ideas in **Markdown** and toggle *Preview* anytime.\n\n- Supports \`inline code\`\n- Auto-saves in your browser\n- Export directly as a .md file`;

  const DEFAULT_CODE = `<style>
  body { margin: 0; height: 100vh; display: grid; place-items: center; background: #090d24; font-family: system-ui, sans-serif; }
  button { padding: 12px 26px; border: 0; border-radius: 99px; color: #fff; font-weight: 700; cursor: pointer;
    background: linear-gradient(90deg, #9333ea, #2563eb); box-shadow: 0 0 24px rgba(139,92,246,.6); transition: transform .15s; }
  button:hover { transform: scale(1.06); }
</style>
<button onclick="this.textContent='Launched! 🚀'">Launch Spark</button>`;

  const safeHref = (raw) => {
    const val = String(raw || '').trim();
    if (val.startsWith('#')) return val;
    try {
      const u = new URL(val);
      return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '#';
    } catch {
      return '#';
    }
  };

  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes) || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const encodeDemo = (str) => {
    try {
      return btoa(unescape(encodeURIComponent(str)));
    } catch {
      return str;
    }
  };

  const decodeDemo = (str) => {
    try {
      return decodeURIComponent(escape(atob(str)));
    } catch {
      return str;
    }
  };

  const renderMarkdownSafe = (md, escapeHTML) => {
    const lines = escapeHTML(md).split('\n');
    const out = [];
    let inList = false;

    const inline = (line) =>
      line
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');

    for (const raw of lines) {
      const line = raw.trimEnd();
      if (/^-\s+/.test(line)) {
        if (!inList) {
          out.push('<ul>');
          inList = true;
        }
        out.push(`<li>${inline(line.slice(2))}</li>`);
        continue;
      }
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      if (/^###\s+/.test(line)) out.push(`<h3>${inline(line.slice(4))}</h3>`);
      else if (/^##\s+/.test(line)) out.push(`<h2>${inline(line.slice(3))}</h2>`);
      else if (/^#\s+/.test(line)) out.push(`<h1>${inline(line.slice(2))}</h1>`);
      else if (line.trim() === '') out.push('<div style="height:6px"></div>');
      else out.push(`<p>${inline(line)}</p>`);
    }
    if (inList) out.push('</ul>');
    return out.join('');
  };

  const generatePassword = (len, opts) => {
    let pool = 'abcdefghijkmnopqrstuvwxyz';
    if (opts.upper) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (opts.numbers) pool += '23456789';
    if (opts.symbols) pool += '!@#$%&*?-_+=';
    let out = '';
    const arr = new Uint32Array(len);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
      for (let i = 0; i < len; i++) out += pool[arr[i] % pool.length];
    } else {
      for (let i = 0; i < len; i++) out += pool[Math.floor(Math.random() * pool.length)];
    }
    return out;
  };

  const copyText = async (text, showToast, label = 'Copied to clipboard!') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label, 'success');
    } catch {
      showToast('Copy blocked by browser — select text manually.', 'info');
    }
  };

  /* Lightweight Web Audio SFX helper */
  let sfxCtx = null;
  const playSfx = (state, freq = 520, dur = 0.08, type = 'sine', vol = 0.07) => {
    if (state && state.sfxMuted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!sfxCtx || sfxCtx.state === 'closed') sfxCtx = new AC();
      if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, sfxCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sfxCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start();
      osc.stop(sfxCtx.currentTime + dur);
    } catch { /* ignore audio errors */ }
  };

  /* WCAG 2.1 contrast helpers */
  const hexLum = (hex) => {
    const clean = String(hex || '#000000').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16) || 0;
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };

  const contrastRatio = (a, b) => {
    const l1 = hexLum(a);
    const l2 = hexLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  /* Safe arithmetic expression evaluator (no eval/Function) */
  const evalCalcExpr = (raw) => {
    const expr = String(raw || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
    if (!expr || !/^[0-9+\-*/().%]+$/.test(expr)) throw new Error('Invalid');
    let i = 0;
    const peek = () => expr[i];
    const eat = () => expr[i++];
    const parseExpr = () => {
      let val = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = eat();
        const rhs = parseTerm();
        val = op === '+' ? val + rhs : val - rhs;
      }
      return val;
    };
    const parseTerm = () => {
      let val = parseUnary();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        const op = eat();
        const rhs = parseUnary();
        if ((op === '/' || op === '%') && rhs === 0) throw new Error('Div0');
        val = op === '*' ? val * rhs : op === '/' ? val / rhs : val % rhs;
      }
      return val;
    };
    const parseUnary = () => {
      if (peek() === '+') { eat(); return parseUnary(); }
      if (peek() === '-') { eat(); return -parseUnary(); }
      return parsePrimary();
    };
    const parsePrimary = () => {
      if (peek() === '(') {
        eat();
        const val = parseExpr();
        if (eat() !== ')') throw new Error('Paren');
        return val;
      }
      const start = i;
      while (/[0-9.]/.test(peek() || '')) eat();
      const numStr = expr.slice(start, i);
      if (!numStr || numStr === '.') throw new Error('Num');
      const num = Number(numStr);
      if (!Number.isFinite(num)) throw new Error('NaN');
      return num;
    };
    const result = parseExpr();
    if (i !== expr.length || !Number.isFinite(result)) throw new Error('Syntax');
    return Number(result.toFixed(10));
  };

  /* Backwards-compatible multi-folder notes envelope stored in noteText */
  const NOTES_PREFIX = '__RKS_FOLDERS__:';
  const NOTE_FOLDERS = ['Ideas', 'Tasks', 'Code'];
  const DEFAULT_FOLDERS = {
    Ideas: DEFAULT_NOTE,
    Tasks: '# Tasks\n\n- [x] Launch RKS UseVerse live on Cloud Run & GitHub Pages\n- [ ] Test Google Sign-In cross-site sync\n- [ ] Share a deep link with friends',
    Code: '# Code Snippets\n\n- `npm start` runs local server\n- `sw.js` caches app shell'
  };

  const decodeNoteFolders = (raw) => {
    if (typeof raw === 'string' && raw.startsWith(NOTES_PREFIX)) {
      try {
        const parsed = JSON.parse(raw.slice(NOTES_PREFIX.length));
        if (parsed && parsed.folders && typeof parsed.folders === 'object') {
          return {
            active: NOTE_FOLDERS.includes(parsed.active) ? parsed.active : 'Ideas',
            folders: {
              Ideas: typeof parsed.folders.Ideas === 'string' ? parsed.folders.Ideas : '',
              Tasks: typeof parsed.folders.Tasks === 'string' ? parsed.folders.Tasks : '',
              Code: typeof parsed.folders.Code === 'string' ? parsed.folders.Code : ''
            }
          };
        }
      } catch { /* fall through */ }
    }
    return {
      active: 'Ideas',
      folders: {
        ...DEFAULT_FOLDERS,
        Ideas: typeof raw === 'string' && raw.length ? raw : DEFAULT_NOTE
      }
    };
  };

  const encodeNoteFolders = (data) =>
    `${NOTES_PREFIX}${JSON.stringify(data)}`.slice(0, 20000);

  /* ---------- Build HTML for each sandbox ---------- */
  const build = (item, ctx) => {
    const { state, escapeHTML, catalog } = ctx;
    const sb = item.sandbox;

    if (sb === 'install') {
      const done = state.installed.includes(item.id);
      const quickItems = catalog.filter((c) => c.id !== item.id && (state.favorites.includes(c.id) || c.featured)).slice(0, 4);
      const bannerHtml = item.id === 'useverse-app'
        ? `<picture class="app-showcase-banner-wrap">
             <source srcset="assets/rks-banner.webp" type="image/webp" />
             <img src="assets/rks-banner.jpg" alt="RKS UseVerse cosmic banner" class="app-showcase-banner" width="1024" height="576" />
           </picture>`
        : '';
      return `
        <div class="sandbox-box">
          ${bannerHtml}
          <div class="sb-header">
            <h4>${done ? 'Installed & Ready' : 'Quick Launcher Installer'}</h4>
            <span class="sb-stats">${done ? 'Verified ✓' : escapeHTML(item.size)}</span>
          </div>
          <p style="font-size:0.84rem;color:var(--text-secondary)">${
            done
              ? `${escapeHTML(item.title)} is installed in your RKS UseVerse workspace.`
              : 'Simulate instant package verification and add this app to your Dashboard.'
          }</p>
          <div class="progress-track"><div class="progress-fill" id="installFill" style="width:${done ? '100%' : '0%'}"></div></div>
          <div class="sb-row" style="justify-content:space-between">
            <span id="installStatus" class="sb-stats">${done ? 'Ready to launch' : `Package size: ${escapeHTML(item.size)}`}</span>
            <button type="button" class="sb-btn" id="runInstallBtn">${done ? 'Launch Now' : 'Start Install'}</button>
          </div>
          ${
            done && quickItems.length
              ? `<div class="quick-switcher">
                   <span class="sb-stats" style="width:100%;margin-bottom:2px">Quick Jump:</span>
                   ${quickItems.map((q) => `<button type="button" class="sb-btn ghost" data-jump-id="${q.id}">${escapeHTML(q.title)}</button>`).join('')}
                 </div>`
              : ''
          }
        </div>`;
    }

    if (sb === 'game') {
      const muted = Boolean(state.sfxMuted);
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Mini Arcade: Star Catcher</h4>
            <span class="sb-stats">Score: <strong id="gameScore">0</strong> &middot; Combo: <strong id="gameCombo">x1</strong> &middot; Best: <strong id="gameBest">${state.highScore}</strong> &middot; Time: <strong id="gameTime">15</strong>s</span>
          </div>
          <div class="sb-row" style="justify-content:space-between;margin-bottom:8px">
            <div class="sb-row" id="starDiffRow">
              <button type="button" class="sb-btn ghost" data-sdiff="easy">Easy</button>
              <button type="button" class="sb-btn ghost active" data-sdiff="normal">Normal</button>
              <button type="button" class="sb-btn ghost" data-sdiff="pro">Pro</button>
            </div>
            <button type="button" class="sb-btn ghost" id="starSfxBtn" aria-label="Toggle sound effects">${muted ? '🔇 SFX Off' : '🔊 SFX On'}</button>
          </div>
          <div class="mini-game-arena" id="gameArena">
            <button type="button" class="star-target" id="starTarget" style="left:45%;top:38%" hidden aria-label="Catch the star">&#11088;</button>
            <div id="gameOverlay" style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,7,24,0.72)">
              <button type="button" class="explore-btn" id="startGameBtn" style="padding:9px 24px;font-size:0.9rem">Start 15s Challenge</button>
            </div>
          </div>
        </div>`;
    }

    if (sb === 'password') {
      const initial = generatePassword(16, { upper: true, numbers: true, symbols: true });
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Pro Tools Multi-Suite</h4>
            <div class="sb-row" id="ptTabs">
              <button type="button" class="sb-btn ghost active" data-pt="pw">PW</button>
              <button type="button" class="sb-btn ghost" data-pt="json">JSON</button>
              <button type="button" class="sb-btn ghost" data-pt="units">Units</button>
              <button type="button" class="sb-btn ghost" data-pt="contrast">Contrast</button>
              <button type="button" class="sb-btn ghost" data-pt="qr">QR</button>
              <button type="button" class="sb-btn ghost" data-pt="focus">Focus</button>
              <button type="button" class="sb-btn ghost" data-pt="calc">Calc</button>
              <button type="button" class="sb-btn ghost" data-pt="dev">Dev</button>
              <button type="button" class="sb-btn ghost" data-pt="glass">Glass</button>
            </div>
          </div>

          <div data-pt-panel="pw">
            <div class="sb-row" style="justify-content:space-between;margin-bottom:6px">
              <span class="sb-stats">Length: <strong id="pwLenVal">16</strong></span>
              <span class="pw-strength" id="pwStrength">Very Strong</span>
            </div>
            <input type="range" id="pwLenRange" min="10" max="32" value="16" style="width:100%;accent-color:#8b5cf6" />
            <div class="pw-options">
              <label><input type="checkbox" id="pwOptUpper" checked /> Uppercase</label>
              <label><input type="checkbox" id="pwOptNum" checked /> Numbers</label>
              <label><input type="checkbox" id="pwOptSym" checked /> Symbols</label>
            </div>
            <div class="tool-output-row">
              <input type="text" id="pwOutput" readonly value="${escapeHTML(initial)}" aria-label="Generated password" />
              <button type="button" class="sb-btn" id="pwRegenBtn">New</button>
              <button type="button" class="sb-btn green" id="pwCopyBtn">Copy</button>
            </div>
          </div>

          <div data-pt-panel="json" hidden>
            <textarea id="jsonInput" class="sb-textarea" style="min-height:92px" placeholder='{"name":"RKS UseVerse","tools":9}'>{"name":"RKS UseVerse","version":"4.9.1","offline":true}</textarea>
            <div class="sb-row" style="justify-content:space-between;margin-top:8px">
              <span id="jsonStatus" class="sb-stats">Ready to validate</span>
              <div class="sb-row">
                <button type="button" class="sb-btn ghost" id="jsonMinifyBtn">Minify</button>
                <button type="button" class="sb-btn green" id="jsonFormatBtn">Format</button>
              </div>
            </div>
          </div>

          <div data-pt-panel="units" hidden>
            <div class="sb-row" style="margin-bottom:8px">
              <select id="unitCat" class="sb-input" style="flex:1;min-width:110px">
                <option value="length">Length</option>
                <option value="weight">Weight</option>
                <option value="temp">Temperature</option>
              </select>
              <input type="number" id="unitVal" class="sb-input" value="10" step="any" style="flex:1;min-width:90px" />
            </div>
            <div class="sb-row" style="margin-bottom:8px">
              <select id="unitFrom" class="sb-input" style="flex:1"></select>
              <span class="sb-stats">&rarr;</span>
              <select id="unitTo" class="sb-input" style="flex:1"></select>
            </div>
            <div class="tool-output-row">
              <input type="text" id="unitResult" readonly aria-label="Converted unit result" />
            </div>
          </div>

          <div data-pt-panel="contrast" hidden>
            <div class="chroma-preview" id="ctPreview" style="height:56px;background:#0f172a;color:#f8fafc;margin-bottom:8px">Sample Heading Aa</div>
            <div class="chroma-pickers" style="justify-content:space-between">
              <label style="display:inline-flex;align-items:center;gap:6px">Text <input type="color" id="ctFg" value="#f8fafc" /></label>
              <label style="display:inline-flex;align-items:center;gap:6px">Background <input type="color" id="ctBg" value="#0f172a" /></label>
              <span class="pw-strength" id="ctBadge">17.85:1 &middot; AAA</span>
            </div>
          </div>

          <div data-pt-panel="qr" hidden>
            <div class="sb-row" style="margin-bottom:8px">
              <input type="text" id="qrInput" class="sb-input" value="https://rks-useverse.cloud.run" maxlength="106" placeholder="URL or text (max 106 chars)" style="flex:1" />
              <button type="button" class="sb-btn green" id="qrDownloadBtn">SVG</button>
            </div>
            <div class="qr-stage">
              <div id="qrBox" class="qr-box"></div>
              <span id="qrStatus" class="sb-stats">Works 100% offline</span>
            </div>
          </div>

          <div data-pt-panel="focus" hidden>
            <div class="sb-row" style="justify-content:center;margin-bottom:10px" id="pomoModes">
              <button type="button" class="sb-btn ghost active" data-pomo="1500">Focus 25m</button>
              <button type="button" class="sb-btn ghost" data-pomo="300">Break 5m</button>
              <button type="button" class="sb-btn ghost" data-pomo="900">Long 15m</button>
            </div>
            <div class="pomo-wrap">
              <svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(148,163,184,0.2)" stroke-width="8"/>
                <circle id="pomoRing" cx="60" cy="60" r="52" fill="none" stroke="url(#rksLogoGrad)" stroke-width="8" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0" transform="rotate(-90 60 60)"/>
              </svg>
              <div class="pomo-time" id="pomoDisplay">25:00</div>
            </div>
            <div class="sb-row" style="justify-content:center;margin-top:8px">
              <button type="button" class="sb-btn green" id="pomoToggleBtn">Start</button>
              <button type="button" class="sb-btn ghost" id="pomoResetBtn">Reset</button>
              <span class="sb-stats">Done: <strong id="pomoDone">0</strong></span>
            </div>
          </div>

          <div data-pt-panel="calc" hidden>
            <div class="calc-tape" id="calcTape">Ready</div>
            <input type="text" id="calcDisplay" class="sb-input calc-display" value="0" aria-label="Calculator display" />
            <div class="calc-grid" id="calcGrid">
              <button type="button" class="calc-key fn" data-c="C">C</button>
              <button type="button" class="calc-key fn" data-c="BS">&#9003;</button>
              <button type="button" class="calc-key fn" data-c="SQRT">&radic;</button>
              <button type="button" class="calc-key op" data-c="÷">&divide;</button>
              <button type="button" class="calc-key" data-c="7">7</button>
              <button type="button" class="calc-key" data-c="8">8</button>
              <button type="button" class="calc-key" data-c="9">9</button>
              <button type="button" class="calc-key op" data-c="×">&times;</button>
              <button type="button" class="calc-key" data-c="4">4</button>
              <button type="button" class="calc-key" data-c="5">5</button>
              <button type="button" class="calc-key" data-c="6">6</button>
              <button type="button" class="calc-key op" data-c="-">&minus;</button>
              <button type="button" class="calc-key" data-c="1">1</button>
              <button type="button" class="calc-key" data-c="2">2</button>
              <button type="button" class="calc-key" data-c="3">3</button>
              <button type="button" class="calc-key op" data-c="+">+</button>
              <button type="button" class="calc-key fn" data-c="SQ">x&sup2;</button>
              <button type="button" class="calc-key" data-c="0">0</button>
              <button type="button" class="calc-key" data-c=".">.</button>
              <button type="button" class="calc-key eq" data-c="=">=</button>
            </div>
          </div>

          <div data-pt-panel="dev" hidden>
            <textarea id="devInput" class="sb-textarea" style="min-height:66px" placeholder="Text, Base64, URL, Unix timestamp (e.g. 1766900000), or ISO date">RKS UseVerse v4.9.1</textarea>
            <div class="dev-btn-row" id="devActions">
              <button type="button" class="sb-btn ghost" data-dev="b64e">B64 Enc</button>
              <button type="button" class="sb-btn ghost" data-dev="b64d">B64 Dec</button>
              <button type="button" class="sb-btn ghost" data-dev="urle">URL Enc</button>
              <button type="button" class="sb-btn ghost" data-dev="urld">URL Dec</button>
              <button type="button" class="sb-btn" data-dev="sha">SHA-256</button>
              <button type="button" class="sb-btn ghost" data-dev="ts">Unix/ISO</button>
            </div>
            <div class="tool-output-row">
              <input type="text" id="devOutput" readonly placeholder="Output appears here" aria-label="Dev converter output" />
              <button type="button" class="sb-btn green" id="devCopyBtn">Copy</button>
            </div>
            <span id="devStatus" class="sb-stats">UTF-8 safe &bull; Web Crypto local</span>
          </div>

          <div data-pt-panel="glass" hidden>
            <div class="glass-stage">
              <div class="glass-preview-card" id="glassPreview">
                Cosmic Glass Card
                <small id="glassPreviewMeta">Blur 12px &bull; Alpha 16%</small>
              </div>
            </div>
            <div class="glass-sliders">
              <label>Blur: <strong id="glBlurVal">12px</strong><input type="range" id="glBlur" min="0" max="24" value="12" /></label>
              <label>Opacity: <strong id="glAlphaVal">16%</strong><input type="range" id="glAlpha" min="5" max="85" value="16" /></label>
              <label>Radius: <strong id="glRadiusVal">16px</strong><input type="range" id="glRadius" min="0" max="32" value="16" /></label>
              <label>Shadow: <strong id="glShadowVal">28px</strong><input type="range" id="glShadow" min="0" max="48" value="28" /></label>
            </div>
            <div class="tool-output-row">
              <input type="text" id="glassCssOut" readonly aria-label="Generated Glassmorphism CSS" />
              <button type="button" class="sb-btn green" id="glassCopyBtn">Copy CSS</button>
            </div>
          </div>
        </div>`;
    }

    if (sb === 'web') {
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Quick Cosmic Bookmarks</h4>
            <span class="sb-stats" id="bmCount">${state.bookmarks.length} saved</span>
          </div>
          <div id="bookmarkList" class="sb-row" style="margin-bottom:10px"></div>
          <form id="addBookmarkForm" class="sb-row">
            <input type="text" id="bmTitle" class="sb-input" placeholder="Label (e.g. Docs)" required style="flex:1;min-width:100px" />
            <input type="url" id="bmUrl" class="sb-input" placeholder="https://example.com" required style="flex:1.4;min-width:140px" />
            <button type="submit" class="sb-btn">Add</button>
          </form>
        </div>`;
    }

    if (sb === 'notes') {
      const folderState = decodeNoteFolders(state.noteText);
      const activeFolder = folderState.active;
      const activeText = folderState.folders[activeFolder] || '';
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Smart Markdown Scratchpad</h4>
            <div class="sb-row">
              <button type="button" class="sb-btn ghost active" id="noteEditTab">Edit</button>
              <button type="button" class="sb-btn ghost" id="notePreviewTab">Preview</button>
              <button type="button" class="sb-btn ghost" id="noteChecklistTab">Checklist</button>
              <button type="button" class="sb-btn green" id="noteExportBtn">Export .md</button>
            </div>
          </div>
          <div class="sb-row" id="noteFolders" style="margin-bottom:8px">
            ${NOTE_FOLDERS.map((f) => `<button type="button" class="sb-btn ghost ${f === activeFolder ? 'active' : ''}" data-nfolder="${f}">📁 ${f}</button>`).join('')}
          </div>
          <textarea id="noteTextarea" class="sb-textarea" aria-label="Markdown notes">${escapeHTML(activeText)}</textarea>
          <div id="notePreview" class="md-preview" hidden></div>
          <div id="noteChecklistPanel" class="note-checklist-panel" hidden>
            <div class="cl-progress-row">
              <span class="sb-stats" id="clProgressText">0 / 0 done &middot; 0%</span>
              <div class="cl-progress-track"><div class="cl-progress-fill" id="clProgressFill" style="width:0%"></div></div>
            </div>
            <div id="clTaskList" class="cl-task-list"></div>
            <form id="clAddForm" class="sb-row" style="margin-top:8px">
              <input type="text" id="clAddInput" class="sb-input" placeholder="Add a new task..." maxlength="120" style="flex:1;min-width:120px" />
              <button type="submit" class="sb-btn green">Add</button>
            </form>
          </div>
          <div class="sb-row" style="justify-content:space-between;margin-top:8px">
            <span class="sb-stats" id="noteStats">0 words &middot; 0 chars</span>
            <span class="sb-stats" id="noteFolderLabel">Folder: ${escapeHTML(activeFolder)}</span>
          </div>
        </div>`;
    }

    if (sb === 'orbit') {
      const muted = Boolean(state.sfxMuted);
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Arcade: Orbit Runner</h4>
            <span class="sb-stats">Score: <strong id="orbitScore">0</strong> &middot; Best: <strong id="orbitBest">${state.orbitBest || 0}</strong></span>
          </div>
          <div class="sb-row" style="justify-content:space-between;margin-bottom:8px">
            <div class="sb-row" id="orbitDiffRow">
              <button type="button" class="sb-btn ghost" data-odiff="easy">Easy</button>
              <button type="button" class="sb-btn ghost active" data-odiff="normal">Normal</button>
              <button type="button" class="sb-btn ghost" data-odiff="pro">Pro</button>
            </div>
            <button type="button" class="sb-btn ghost" id="orbitSfxBtn" aria-label="Toggle sound effects">${muted ? '🔇 SFX Off' : '🔊 SFX On'}</button>
          </div>
          <div class="orbit-wrap">
            <canvas id="orbitCanvas" class="orbit-canvas" width="540" height="185"></canvas>
            <div class="orbit-overlay" id="orbitOverlay">
              <div>
                <p style="font-size:0.84rem;color:#cbd5e1;margin-bottom:8px">Steer with &larr; / &rarr; (or buttons below) to dodge asteroids!</p>
                <button type="button" class="explore-btn" id="orbitStartBtn" style="padding:8px 22px;font-size:0.88rem">Launch Ship</button>
              </div>
            </div>
          </div>
          <div class="orbit-controls">
            <button type="button" class="sb-btn ghost" id="orbitLeftBtn">&larr; Left</button>
            <button type="button" class="sb-btn ghost" id="orbitRightBtn">Right &rarr;</button>
          </div>
        </div>`;
    }

    if (sb === 'codepad') {
      const code = typeof state.codeSnippet === 'string' ? state.codeSnippet : DEFAULT_CODE;
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Live HTML / CSS / JS Pad</h4>
            <div class="sb-row">
              <button type="button" class="sb-btn ghost" id="codeResetBtn">Reset</button>
              <button type="button" class="sb-btn green" id="codeRunBtn">Run Preview</button>
            </div>
          </div>
          <textarea id="codeInput" class="sb-textarea" aria-label="HTML CSS JS code">${escapeHTML(code)}</textarea>
          <iframe id="codeOutput" class="code-iframe" sandbox="allow-scripts" title="Live code preview"></iframe>
        </div>`;
    }

    if (sb === 'chroma') {
      const c1 = state.chroma?.c1 || '#9333ea';
      const c2 = state.chroma?.c2 || '#22d3ee';
      const angle = Number.isFinite(state.chroma?.angle) ? state.chroma.angle : 135;
      const css = `linear-gradient(${angle}deg, ${c1}, ${c2})`;
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Live Gradient &amp; Palette Lab</h4>
            <button type="button" class="sb-btn ghost" id="chromaRandBtn">Randomize</button>
          </div>
          <div class="chroma-preview" id="chromaPreview" style="background:${css}">RKS Chroma Preview</div>
          <div class="chroma-pickers">
            <label style="display:inline-flex;align-items:center;gap:6px">Color A <input type="color" id="chromaC1" value="${escapeHTML(c1)}" /></label>
            <label style="display:inline-flex;align-items:center;gap:6px">Color B <input type="color" id="chromaC2" value="${escapeHTML(c2)}" /></label>
            <label style="flex:1;min-width:130px;display:inline-flex;align-items:center;gap:8px">Angle <strong id="chromaAngleVal">${angle}&deg;</strong>
              <input type="range" id="chromaAngle" min="0" max="360" value="${angle}" style="flex:1;accent-color:#8b5cf6" />
            </label>
          </div>
          <div class="tool-output-row">
            <input type="text" id="chromaCss" readonly value="background: ${css};" aria-label="Generated CSS gradient" />
            <button type="button" class="sb-btn green" id="chromaCopyBtn">Copy CSS</button>
          </div>
        </div>`;
    }

    if (sb === 'synth') {
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Pulse Ambient Synth (Web Audio)</h4>
            <span class="sb-stats" id="synthStatus">Paused</span>
          </div>
          <div class="synth-bars" id="synthBars">
            ${Array.from({ length: 14 }, (_, i) => `<span class="synth-bar" style="animation-delay:${(i * 0.08).toFixed(2)}s"></span>`).join('')}
          </div>
          <div class="sb-row" style="justify-content:space-between;margin-bottom:8px">
            <div class="sb-row">
              <button type="button" class="sb-btn ghost active" data-mood="nebula">Nebula</button>
              <button type="button" class="sb-btn ghost" data-mood="lofi">Lo-Fi</button>
              <button type="button" class="sb-btn ghost" data-mood="orbit">Deep Orbit</button>
            </div>
            <button type="button" class="sb-btn green" id="synthToggleBtn">Play Synth</button>
          </div>
          <label style="display:flex;align-items:center;gap:10px;font-size:0.8rem;color:var(--text-secondary)">
            <span>Volume</span>
            <input type="range" id="synthVol" min="0" max="100" value="35" style="flex:1;accent-color:#8b5cf6" />
          </label>
        </div>`;
    }

    if (sb === 'vault') {
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>VaultGuard Locker (Local Demo)</h4>
            <span class="sb-stats">Obfuscated in browser</span>
          </div>
          <div class="sb-list" id="vaultList"></div>
          <form id="vaultForm" class="sb-row">
            <input type="text" id="vaultLabel" class="sb-input" placeholder="Label (e.g. Demo PIN)" required style="flex:1;min-width:110px" />
            <input type="text" id="vaultSecret" class="sb-input" placeholder="Secret value..." required style="flex:1.4;min-width:130px" />
            <button type="submit" class="sb-btn green">Store</button>
          </form>
        </div>`;
    }

    if (sb === 'drive') {
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>SkySync Local File Hub</h4>
            <span class="sb-stats" id="driveCount">0 files</span>
          </div>
          <div class="drop-zone" id="driveDrop" tabindex="0" role="button" aria-label="Choose or drop files to preview">
            Drop files here or click to inspect &amp; stash locally
            <input type="file" id="driveInput" multiple hidden />
          </div>
          <div class="sb-list" id="driveList"></div>
          <div class="file-preview-box" id="drivePreview" hidden></div>
        </div>`;
    }

    if (sb === 'memory') {
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Cosmic Memory Match</h4>
            <span class="sb-stats">Moves: <strong id="memMoves">0</strong> &middot; Time: <strong id="memTime">0s</strong> &middot; Best: <strong id="memBest">—</strong></span>
          </div>
          <div class="sb-row" style="justify-content:space-between">
            <div class="sb-row" id="memDiffBtns" style="gap:5px">
              <button type="button" class="sb-btn ghost" data-mdiff="easy">Easy</button>
              <button type="button" class="sb-btn ghost active" data-mdiff="normal">Normal</button>
              <button type="button" class="sb-btn ghost" data-mdiff="pro">Pro</button>
            </div>
            <div class="sb-row" style="gap:5px">
              <button type="button" class="sb-btn ghost" id="memSfxBtn">${state.sfxMuted ? 'SFX Off' : 'SFX On'}</button>
              <button type="button" class="sb-btn green" id="memResetBtn">New Game</button>
            </div>
          </div>
          <div class="mem-grid" id="memGrid" aria-label="Cosmic Memory card grid"></div>
          <p class="sb-stats" id="memStatus" style="margin-top:8px;text-align:center">Flip two tiles to find matching cosmic pairs!</p>
        </div>`;
    }

    if (sb === 'typer') {
      return `
        <div class="sandbox-box">
          <div class="sb-header">
            <h4>Star Typer Arcade</h4>
            <span class="sb-stats">WPM: <strong id="typerWpm">0</strong> &middot; Acc: <strong id="typerAcc">100%</strong> &middot; Best: <strong id="typerBest">—</strong></span>
          </div>
          <div class="sb-row" style="justify-content:space-between;margin-bottom:8px">
            <div class="sb-row" id="typerDiffBtns" style="gap:5px">
              <button type="button" class="sb-btn ghost active" data-tdiff="easy">Easy</button>
              <button type="button" class="sb-btn ghost" data-tdiff="normal">Normal</button>
              <button type="button" class="sb-btn ghost" data-tdiff="pro">Pro</button>
            </div>
            <div class="sb-row" style="gap:5px">
              <span class="sb-stats">Time: <strong id="typerTime">30s</strong></span>
              <button type="button" class="sb-btn ghost" id="typerSfxBtn">${state.sfxMuted ? 'SFX Off' : 'SFX On'}</button>
              <button type="button" class="sb-btn green" id="typerStartBtn">Start</button>
            </div>
          </div>
          <div class="typer-prompt" id="typerPrompt" aria-live="polite">Press <strong>Start</strong> and type the cosmic words as fast as you can!</div>
          <input type="text" id="typerInput" class="sb-input typer-input" placeholder="Click Start, then type here..." autocomplete="off" spellcheck="false" disabled />
          <p class="sb-stats" id="typerStatus" style="margin-top:8px;text-align:center">Combo: <strong id="typerCombo">0</strong> &middot; Clear prompts to keep your streak alive.</p>
        </div>`;
    }

    if (sb === 'budget') {
      const sha = '4bdf9c66276d5a4af3e560b2defb7168030769902fec555ad2022fcd99854cce';
      return `
        <div class="sandbox-box fb-showcase">
          <picture class="fb-banner-wrap">
            <source srcset="assets/fb-feature.webp" type="image/webp" />
            <img src="assets/fb-feature.png" alt="RKS: Family Budget Book feature banner" class="fb-banner-img" width="1024" height="500" />
          </picture>
          <div class="sb-header" style="margin-bottom:10px">
            <h4>RKS: Family Budget Book (Android)</h4>
            <span class="sb-stats">v1.4 APK &middot; 3.4 MB &middot; Android 7.0+</span>
          </div>
          <div class="fb-showcase-grid">
            <div class="fb-phone-col">
              <div class="fb-phone-frame">
                <picture id="fbScreenPic">
                  <source id="fbScreenWebp" srcset="assets/fb-home.webp" type="image/webp" />
                  <img id="fbScreenImg" src="assets/fb-home.jpg" alt="RKS Family Budget Book Home screen" class="fb-screen-img" width="720" height="1493" />
                </picture>
              </div>
              <div class="fb-screen-tabs" role="tablist" aria-label="App screenshots">
                <button type="button" class="sb-btn ghost active fb-tab-btn" data-fb-screen="home" role="tab" aria-selected="true">Home</button>
                <button type="button" class="sb-btn ghost fb-tab-btn" data-fb-screen="trends" role="tab" aria-selected="false">Trends</button>
                <button type="button" class="sb-btn ghost fb-tab-btn" data-fb-screen="history" role="tab" aria-selected="false">History</button>
                <button type="button" class="sb-btn ghost fb-tab-btn" data-fb-screen="backup" role="tab" aria-selected="false">Backup</button>
              </div>
            </div>
            <div class="fb-info-col">
              <div class="fb-screen-caption">
                <strong id="fbScreenTitle">Monthly Home Dashboard</strong>
                <p id="fbScreenDesc">Budget progress bars, kitchen/home/savings cards, and quick-add expense buttons — all offline on your phone.</p>
              </div>
              <div class="detail-tags">
                <span class="detail-tag fb-tag-ok">No INTERNET Perm</span>
                <span class="detail-tag fb-tag-ok">Zero Ads</span>
                <span class="detail-tag fb-tag-ok">RSA-2048 Signed</span>
                <span class="detail-tag">3.4 MB Shrunk</span>
                <span class="detail-tag">FY Apr&ndash;Mar View</span>
                <span class="detail-tag">Photo Compression</span>
                <span class="detail-tag">ZIP &amp; CSV Backup</span>
              </div>
              <p class="fb-version-note verified">Verified <strong>v1.4</strong> (<code>versionCode 8</code>) &mdash; <strong>Financial Year (Apr&ndash;Mar) &amp; Calendar Year overview</strong>, tighter 1280px photo compression, live storage usage, and safe in-place upgrade.</p>
              <div class="fb-sha-box">
                <div class="fb-sha-head">
                  <span>APK SHA-256 Checksum</span>
                  <button type="button" class="sb-btn ghost fb-copy-btn" id="copyBudgetShaBtn">Copy Hash</button>
                </div>
                <code class="fb-sha-val" id="budgetShaVal">${sha}</code>
              </div>
              <details class="fb-install-tip">
                <summary>How to install the APK on Android</summary>
                <ol>
                  <li>Tap <strong>Download APK</strong> below and open the file when complete.</li>
                  <li>Allow <em>Install unknown apps</em> for your browser if Android asks.</li>
                  <li>Optional: verify the SHA-256 checksum matches before installing.</li>
                </ol>
              </details>
            </div>
          </div>
          <div class="sb-row fb-cta-row">
            <a class="sb-btn green" id="dlBudgetApkBtn" href="https://rajeshpat09-glitch.github.io/rks-family-budget/downloads/RKS-Family-Budget-Book.apk" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Download APK (3.4 MB)</a>
            <a class="sb-btn ghost" id="openBudgetSiteBtn" href="https://rajeshpat09-glitch.github.io/rks-family-budget/" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Official Website &#8599;</a>
            <a class="sb-btn ghost" id="openBudgetPrivacyBtn" href="https://rajeshpat09-glitch.github.io/rks-family-budget/privacy.html" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Privacy Policy &#8599;</a>
          </div>
        </div>`;
    }

    // Reaction tester ('reaction')
    return `
      <div class="sandbox-box">
        <div class="sb-header">
          <h4>QuickBench Reaction Tester</h4>
          <span class="sb-stats">Best: <strong id="rxBest">${state.rxBest ? `${state.rxBest} ms` : '—'}</strong> &middot; Avg(5): <strong id="rxAvg">—</strong></span>
        </div>
        <button type="button" class="reaction-pad idle" id="rxPad">
          Click to Start Reflex Test
        </button>
        <p class="sb-stats" id="rxRank" style="margin-top:8px;text-align:center">Wait for green, then click as fast as you can.</p>
      </div>`;
  };

  /* ---------- Wire Events & Return Cleanup ---------- */
  const wire = (item, ctx) => {
    const { state, saveState, showToast, logActivity, renderCards, openAppModal, escapeHTML } = ctx;
    const cleanups = [];
    const onCleanup = (fn) => cleanups.push(fn);
    const sb = item.sandbox;

    if (sb === 'install') {
      const btn = document.getElementById('runInstallBtn');
      const fill = document.getElementById('installFill');
      const status = document.getElementById('installStatus');
      let timer = null;
      onCleanup(() => { if (timer) clearInterval(timer); });

      document.querySelectorAll('[data-jump-id]').forEach((jBtn) => {
        jBtn.addEventListener('click', () => openAppModal(jBtn.dataset.jumpId));
      });

      if (btn) {
        btn.addEventListener('click', () => {
          if (state.installed.includes(item.id)) {
            logActivity(item, 'Launched');
            showToast(`${item.title} launched!`, 'success');
            return;
          }
          btn.disabled = true;
          btn.textContent = 'Installing...';
          let pct = 0;
          timer = setInterval(() => {
            pct += 16;
            if (pct >= 100) {
              clearInterval(timer);
              timer = null;
              state.installed = Array.from(new Set([...state.installed, item.id]));
              logActivity(item, 'Installed');
              fill.style.width = '100%';
              status.textContent = 'Verified ✓ Ready to launch';
              btn.disabled = false;
              btn.textContent = 'Launch Now';
              showToast(`${item.title} installed successfully!`, 'success');
              renderCards();
            } else {
              fill.style.width = `${pct}%`;
              status.textContent = `Verifying & unpacking... ${pct}%`;
            }
          }, 110);
        });
      }
    }

    if (sb === 'game') {
      const startBtn = document.getElementById('startGameBtn');
      const overlay = document.getElementById('gameOverlay');
      const arena = document.getElementById('gameArena');
      const star = document.getElementById('starTarget');
      const scoreEl = document.getElementById('gameScore');
      const comboEl = document.getElementById('gameCombo');
      const bestEl = document.getElementById('gameBest');
      const timeEl = document.getElementById('gameTime');
      const sfxBtn = document.getElementById('starSfxBtn');
      const diffBtns = document.querySelectorAll('[data-sdiff]');

      const DIFF = {
        easy: { secs: 20, size: 42, windowMs: 1250 },
        normal: { secs: 15, size: 34, windowMs: 900 },
        pro: { secs: 12, size: 26, windowMs: 680 }
      };
      let diff = 'normal';
      let timer = null;
      let score = 0;
      let timeLeft = DIFF[diff].secs;
      let lastHit = 0;
      let combo = 1;

      onCleanup(() => { if (timer) clearInterval(timer); });

      sfxBtn.addEventListener('click', () => {
        state.sfxMuted = !state.sfxMuted;
        saveState();
        sfxBtn.textContent = state.sfxMuted ? '🔇 SFX Off' : '🔊 SFX On';
      });

      diffBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          diffBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          diff = btn.dataset.sdiff;
          star.style.width = `${DIFF[diff].size}px`;
          star.style.height = `${DIFF[diff].size}px`;
          timeEl.textContent = String(DIFF[diff].secs);
          startBtn.textContent = `Start ${DIFF[diff].secs}s Challenge`;
        });
      });

      const moveStar = () => {
        const sz = DIFF[diff].size;
        const maxX = Math.max(10, arena.clientWidth - sz - 10);
        const maxY = Math.max(10, arena.clientHeight - sz - 10);
        star.style.left = `${Math.floor(Math.random() * maxX)}px`;
        star.style.top = `${Math.floor(Math.random() * maxY)}px`;
      };

      star.addEventListener('click', () => {
        const now = Date.now();
        combo = now - lastHit < DIFF[diff].windowMs ? Math.min(5, combo + 1) : 1;
        lastHit = now;
        score += combo;
        playSfx(state, 480 + combo * 90, 0.09, 'triangle', 0.08);
        scoreEl.textContent = String(score);
        comboEl.textContent = `x${combo}`;
        if (score > state.highScore) {
          state.highScore = score;
          bestEl.textContent = String(score);
          saveState();
        }
        moveStar();
      });

      startBtn.addEventListener('click', () => {
        score = 0;
        combo = 1;
        lastHit = 0;
        timeLeft = DIFF[diff].secs;
        star.style.width = `${DIFF[diff].size}px`;
        star.style.height = `${DIFF[diff].size}px`;
        scoreEl.textContent = '0';
        comboEl.textContent = 'x1';
        timeEl.textContent = String(timeLeft);
        overlay.style.display = 'none';
        star.hidden = false;
        moveStar();
        playSfx(state, 660, 0.1, 'sine', 0.06);
        logActivity(item, `Played Star Catcher (${diff})`);

        if (timer) clearInterval(timer);
        timer = setInterval(() => {
          timeLeft -= 1;
          timeEl.textContent = String(timeLeft);
          if (timeLeft <= 0) {
            clearInterval(timer);
            timer = null;
            star.hidden = true;
            overlay.style.display = 'grid';
            playSfx(state, 320, 0.22, 'sawtooth', 0.05);
            startBtn.textContent = `Play Again (Score: ${score})`;
            showToast(`Round finished! Score: ${score}`, 'success');
          }
        }, 1000);
      });
    }

    if (sb === 'password') {
      /* Tab switcher */
      const tabBtns = document.querySelectorAll('[data-pt]');
      const panels = document.querySelectorAll('[data-pt-panel]');
      tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          tabBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const key = btn.dataset.pt;
          panels.forEach((p) => { p.hidden = p.dataset.ptPanel !== key; });
        });
      });

      /* Tab 1: Password Generator */
      const range = document.getElementById('pwLenRange');
      const lenVal = document.getElementById('pwLenVal');
      const out = document.getElementById('pwOutput');
      const regen = document.getElementById('pwRegenBtn');
      const copy = document.getElementById('pwCopyBtn');
      const strength = document.getElementById('pwStrength');
      const optU = document.getElementById('pwOptUpper');
      const optN = document.getElementById('pwOptNum');
      const optS = document.getElementById('pwOptSym');

      const updatePw = () => {
        const len = Number(range.value);
        lenVal.textContent = String(len);
        const opts = { upper: optU.checked, numbers: optN.checked, symbols: optS.checked };
        out.value = generatePassword(len, opts);
        const score = (len >= 16 ? 2 : 1) + (opts.upper ? 1 : 0) + (opts.numbers ? 1 : 0) + (opts.symbols ? 1 : 0);
        strength.textContent = score >= 5 ? 'Very Strong' : score >= 3 ? 'Strong' : 'Basic';
      };

      [range, optU, optN, optS].forEach((el) => el.addEventListener('input', updatePw));
      regen.addEventListener('click', () => {
        updatePw();
        showToast('New password generated', 'info');
      });
      copy.addEventListener('click', () => copyText(out.value, showToast, 'Password copied!'));

      /* Tab 2: JSON Formatter */
      const jIn = document.getElementById('jsonInput');
      const jStatus = document.getElementById('jsonStatus');
      const formatJson = (spaces) => {
        try {
          const parsed = JSON.parse(jIn.value);
          jIn.value = JSON.stringify(parsed, null, spaces);
          jStatus.textContent = spaces ? 'Valid JSON ✓ Formatted' : 'Valid JSON ✓ Minified';
          jStatus.style.color = '#34d399';
        } catch (err) {
          jStatus.textContent = `Invalid JSON: ${err.message.slice(0, 48)}`;
          jStatus.style.color = '#fb7185';
        }
      };
      document.getElementById('jsonFormatBtn').addEventListener('click', () => formatJson(2));
      document.getElementById('jsonMinifyBtn').addEventListener('click', () => formatJson(0));

      /* Tab 3: Unit Converter */
      const uCat = document.getElementById('unitCat');
      const uVal = document.getElementById('unitVal');
      const uFrom = document.getElementById('unitFrom');
      const uTo = document.getElementById('unitTo');
      const uRes = document.getElementById('unitResult');

      const UNITS = {
        length: { km: 1000, m: 1, mi: 1609.344, ft: 0.3048 },
        weight: { kg: 1000, g: 1, lb: 453.592 },
        temp: { C: 'C', F: 'F', K: 'K' }
      };

      const populateUnits = () => {
        const keys = Object.keys(UNITS[uCat.value]);
        uFrom.innerHTML = keys.map((k) => `<option value="${k}">${k}</option>`).join('');
        uTo.innerHTML = keys.map((k, i) => `<option value="${k}" ${i === 1 ? 'selected' : ''}>${k}</option>`).join('');
        convertUnit();
      };

      const convertUnit = () => {
        const v = Number(uVal.value);
        if (!Number.isFinite(v)) { uRes.value = '—'; return; }
        const cat = uCat.value;
        const from = uFrom.value;
        const to = uTo.value;
        let outVal = v;
        if (cat === 'temp') {
          let c = from === 'C' ? v : from === 'F' ? (v - 32) * (5 / 9) : v - 273.15;
          outVal = to === 'C' ? c : to === 'F' ? c * (9 / 5) + 32 : c + 273.15;
        } else {
          outVal = (v * UNITS[cat][from]) / UNITS[cat][to];
        }
        uRes.value = `${v} ${from} = ${Number(outVal.toFixed(4))} ${to}`;
      };
      uCat.addEventListener('change', populateUnits);
      [uVal, uFrom, uTo].forEach((el) => el.addEventListener('input', convertUnit));
      populateUnits();

      /* Tab 4: WCAG Contrast Checker */
      const ctFg = document.getElementById('ctFg');
      const ctBg = document.getElementById('ctBg');
      const ctPrev = document.getElementById('ctPreview');
      const ctBadge = document.getElementById('ctBadge');
      const updateContrast = () => {
        const ratio = contrastRatio(ctFg.value, ctBg.value);
        ctPrev.style.color = ctFg.value;
        ctPrev.style.background = ctBg.value;
        const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Low';
        ctBadge.textContent = `${ratio.toFixed(2)}:1 · ${grade}`;
        ctBadge.style.color = ratio >= 4.5 ? '#34d399' : ratio >= 3 ? '#fbbf24' : '#fb7185';
        ctBadge.style.background = ratio >= 4.5 ? 'rgba(16,185,129,0.18)' : ratio >= 3 ? 'rgba(251,191,36,0.18)' : 'rgba(244,63,94,0.18)';
      };
      [ctFg, ctBg].forEach((el) => el.addEventListener('input', updateContrast));
      updateContrast();

      /* Tab 5: Offline QR Code Generator */
      const qrInput = document.getElementById('qrInput');
      const qrBox = document.getElementById('qrBox');
      const qrStatus = document.getElementById('qrStatus');
      const qrDownloadBtn = document.getElementById('qrDownloadBtn');
      let lastQrSvg = '';
      const renderQr = () => {
        if (!window.RksQR) {
          qrStatus.textContent = 'QR engine unavailable';
          return;
        }
        try {
          lastQrSvg = window.RksQR.generateSVG(qrInput.value, 148);
          qrBox.innerHTML = lastQrSvg;
          qrStatus.textContent = `${new TextEncoder().encode(qrInput.value.trim()).length} bytes · Ready to scan`;
          qrStatus.style.color = '';
        } catch (err) {
          lastQrSvg = '';
          qrBox.innerHTML = '';
          qrStatus.textContent = err.message;
          qrStatus.style.color = '#fb7185';
        }
      };
      qrInput.addEventListener('input', renderQr);
      qrDownloadBtn.addEventListener('click', () => {
        if (!lastQrSvg) { showToast('Enter valid text for QR first.', 'info'); return; }
        const blob = new Blob([lastQrSvg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rks-qr-code.svg';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Downloaded rks-qr-code.svg', 'success');
      });
      renderQr();

      /* Tab 6: Pomodoro Focus Timer */
      const pomoDisplay = document.getElementById('pomoDisplay');
      const pomoRing = document.getElementById('pomoRing');
      const pomoToggleBtn = document.getElementById('pomoToggleBtn');
      const pomoResetBtn = document.getElementById('pomoResetBtn');
      const pomoDoneEl = document.getElementById('pomoDone');
      const pomoModeBtns = document.querySelectorAll('[data-pomo]');
      const CIRC = 326.7;
      let pomoTotal = 1500;
      let pomoLeft = 1500;
      let pomoTimer = null;
      let pomoDone = 0;

      const drawPomo = () => {
        const m = String(Math.floor(pomoLeft / 60)).padStart(2, '0');
        const s = String(pomoLeft % 60).padStart(2, '0');
        pomoDisplay.textContent = `${m}:${s}`;
        const frac = 1 - pomoLeft / Math.max(1, pomoTotal);
        pomoRing.setAttribute('stroke-dashoffset', (frac * CIRC).toFixed(1));
      };
      const stopPomo = () => {
        if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
        pomoToggleBtn.textContent = 'Start';
      };
      onCleanup(stopPomo);
      pomoModeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          stopPomo();
          pomoModeBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          pomoTotal = Number(btn.dataset.pomo);
          pomoLeft = pomoTotal;
          drawPomo();
        });
      });
      pomoToggleBtn.addEventListener('click', () => {
        if (pomoTimer) { stopPomo(); return; }
        if (pomoLeft <= 0) pomoLeft = pomoTotal;
        pomoToggleBtn.textContent = 'Pause';
        pomoTimer = setInterval(() => {
          pomoLeft -= 1;
          drawPomo();
          if (pomoLeft <= 0) {
            stopPomo();
            pomoDone += 1;
            pomoDoneEl.textContent = String(pomoDone);
            playSfx(state, 587, 0.16, 'sine', 0.08);
            setTimeout(() => playSfx(state, 880, 0.25, 'triangle', 0.08), 160);
            showToast('Focus session complete! Nice work!', 'success');
          }
        }, 1000);
      });
      pomoResetBtn.addEventListener('click', () => {
        stopPomo();
        pomoLeft = pomoTotal;
        drawPomo();
      });
      drawPomo();

      /* Tab 7: Cosmic Calculator (Safe zero-eval parser) */
      const calcDisplay = document.getElementById('calcDisplay');
      const calcTape = document.getElementById('calcTape');
      const calcGrid = document.getElementById('calcGrid');
      const runCalc = () => {
        try {
          const expr = calcDisplay.value;
          const res = evalCalcExpr(expr);
          calcTape.textContent = `${expr} = ${res}`;
          calcDisplay.value = String(res);
          playSfx(state, 620, 0.05, 'sine', 0.04);
        } catch {
          calcTape.textContent = 'Invalid expression';
        }
      };
      calcGrid.addEventListener('click', (e) => {
        const key = e.target.closest('[data-c]');
        if (!key) return;
        const c = key.dataset.c;
        if (c === 'C') { calcDisplay.value = '0'; calcTape.textContent = 'Ready'; return; }
        if (c === 'BS') {
          calcDisplay.value = calcDisplay.value.length > 1 ? calcDisplay.value.slice(0, -1) : '0';
          return;
        }
        if (c === 'SQRT') {
          try {
            const v = evalCalcExpr(calcDisplay.value);
            if (v < 0) { calcTape.textContent = 'Cannot √ negative'; return; }
            const r = Number(Math.sqrt(v).toFixed(10));
            calcTape.textContent = `√(${v}) = ${r}`;
            calcDisplay.value = String(r);
          } catch { calcTape.textContent = 'Invalid expression'; }
          return;
        }
        if (c === 'SQ') {
          try {
            const v = evalCalcExpr(calcDisplay.value);
            const r = Number((v * v).toFixed(10));
            calcTape.textContent = `(${v})² = ${r}`;
            calcDisplay.value = String(r);
          } catch { calcTape.textContent = 'Invalid expression'; }
          return;
        }
        if (c === '=') { runCalc(); return; }
        calcDisplay.value = calcDisplay.value === '0' && /[0-9]/.test(c) ? c : `${calcDisplay.value}${c}`;
      });
      calcDisplay.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); runCalc(); }
      });

      /* Tab 8: Dev Encode / Decode / SHA-256 / Timestamp */
      const devInput = document.getElementById('devInput');
      const devOutput = document.getElementById('devOutput');
      const devStatus = document.getElementById('devStatus');
      const devActions = document.getElementById('devActions');
      const devCopyBtn = document.getElementById('devCopyBtn');
      const enc = new TextEncoder();
      const dec = new TextDecoder();
      const utf8ToB64 = (str) => {
        const bytes = enc.encode(str);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
      };
      const b64ToUtf8 = (b64) => {
        const bin = atob(b64.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        return dec.decode(bytes);
      };
      devActions.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-dev]');
        if (!btn) return;
        const mode = btn.dataset.dev;
        const raw = devInput.value;
        try {
          if (mode === 'b64e') {
            devOutput.value = utf8ToB64(raw);
            devStatus.textContent = 'Encoded to Base64 (UTF-8)';
          } else if (mode === 'b64d') {
            devOutput.value = b64ToUtf8(raw);
            devStatus.textContent = 'Decoded from Base64';
          } else if (mode === 'urle') {
            devOutput.value = encodeURIComponent(raw);
            devStatus.textContent = 'URL-encoded';
          } else if (mode === 'urld') {
            devOutput.value = decodeURIComponent(raw);
            devStatus.textContent = 'URL-decoded';
          } else if (mode === 'sha') {
            if (!window.crypto || !window.crypto.subtle) {
              devStatus.textContent = 'Web Crypto requires HTTPS or localhost.';
              return;
            }
            const hashBuf = await window.crypto.subtle.digest('SHA-256', enc.encode(raw));
            const hex = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
            devOutput.value = hex;
            devStatus.textContent = 'SHA-256 digest computed locally';
          } else if (mode === 'ts') {
            const trimmed = raw.trim();
            if (/^-?\d+$/.test(trimmed)) {
              const num = Number(trimmed);
              const ms = Math.abs(num) < 1e12 ? num * 1000 : num;
              const d = new Date(ms);
              if (Number.isNaN(d.getTime())) throw new Error('Invalid timestamp');
              devOutput.value = d.toISOString();
              devStatus.textContent = `Converted Unix (${Math.abs(num) < 1e12 ? 'sec' : 'ms'}) to ISO UTC`;
            } else {
              const d = trimmed ? new Date(trimmed) : new Date();
              if (Number.isNaN(d.getTime())) throw new Error('Invalid date');
              devOutput.value = String(Math.floor(d.getTime() / 1000));
              devStatus.textContent = `Converted to Unix seconds (${d.toISOString()})`;
            }
          }
          playSfx(state, 560, 0.05, 'sine', 0.04);
        } catch {
          devStatus.textContent = 'Invalid input for selected conversion.';
        }
      });
      devCopyBtn.addEventListener('click', () => {
        if (!devOutput.value) return;
        copyText(devOutput.value, showToast, 'Output copied!');
      });

      /* Tab 9: CSS Glass & Shadow Generator */
      const glBlur = document.getElementById('glBlur');
      const glAlpha = document.getElementById('glAlpha');
      const glRadius = document.getElementById('glRadius');
      const glShadow = document.getElementById('glShadow');
      const glBlurVal = document.getElementById('glBlurVal');
      const glAlphaVal = document.getElementById('glAlphaVal');
      const glRadiusVal = document.getElementById('glRadiusVal');
      const glShadowVal = document.getElementById('glShadowVal');
      const glassPreview = document.getElementById('glassPreview');
      const glassPreviewMeta = document.getElementById('glassPreviewMeta');
      const glassCssOut = document.getElementById('glassCssOut');
      const glassCopyBtn = document.getElementById('glassCopyBtn');
      const updateGlass = () => {
        const blur = Number(glBlur.value);
        const alphaPct = Number(glAlpha.value);
        const alpha = (alphaPct / 100).toFixed(2);
        const radius = Number(glRadius.value);
        const shadow = Number(glShadow.value);
        glBlurVal.textContent = `${blur}px`;
        glAlphaVal.textContent = `${alphaPct}%`;
        glRadiusVal.textContent = `${radius}px`;
        glShadowVal.textContent = `${shadow}px`;
        const bg = `rgba(255, 255, 255, ${alpha})`;
        const boxShadow = `0 ${Math.round(shadow * 0.45)}px ${shadow}px rgba(0, 0, 0, 0.35)`;
        glassPreview.style.background = bg;
        glassPreview.style.backdropFilter = `blur(${blur}px)`;
        glassPreview.style.webkitBackdropFilter = `blur(${blur}px)`;
        glassPreview.style.borderRadius = `${radius}px`;
        glassPreview.style.boxShadow = boxShadow;
        glassPreviewMeta.textContent = `Blur ${blur}px • Alpha ${alphaPct}%`;
        glassCssOut.value = `background: ${bg}; backdrop-filter: blur(${blur}px); border-radius: ${radius}px; border: 1px solid rgba(255,255,255,0.25); box-shadow: ${boxShadow};`;
      };
      [glBlur, glAlpha, glRadius, glShadow].forEach((inp) => inp.addEventListener('input', updateGlass));
      glassCopyBtn.addEventListener('click', () => copyText(glassCssOut.value, showToast, 'Glass CSS copied!'));
      updateGlass();
    }

    if (sb === 'web') {
      const list = document.getElementById('bookmarkList');
      const count = document.getElementById('bmCount');
      const form = document.getElementById('addBookmarkForm');

      const renderBookmarks = () => {
        count.textContent = `${state.bookmarks.length} saved`;
        list.innerHTML = state.bookmarks.length
          ? state.bookmarks.map((bm, idx) => {
              const href = safeHref(bm.url);
              const external = href.startsWith('http');
              return `<span class="bm-chip">
                <a href="${escapeHTML(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${escapeHTML(bm.title)} &#8599;</a>
                <button type="button" class="bm-del" data-bm-del="${idx}" aria-label="Remove ${escapeHTML(bm.title)}">&times;</button>
              </span>`;
            }).join('')
          : `<span class="sb-stats">No bookmarks yet — add one below.</span>`;
      };

      renderBookmarks();
      list.addEventListener('click', (e) => {
        const del = e.target.closest('[data-bm-del]');
        if (!del) return;
        const idx = Number(del.dataset.bmDel);
        state.bookmarks.splice(idx, 1);
        saveState();
        renderBookmarks();
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('bmTitle').value.trim();
        const url = document.getElementById('bmUrl').value.trim();
        if (!title || safeHref(url) === '#') {
          showToast('Please enter a valid http/https URL.', 'info');
          return;
        }
        state.bookmarks.push({ title, url });
        saveState();
        renderBookmarks();
        form.reset();
        showToast(`Bookmark "${title}" added`, 'success');
      });
    }

    if (sb === 'notes') {
      const ta = document.getElementById('noteTextarea');
      const prev = document.getElementById('notePreview');
      const clPanel = document.getElementById('noteChecklistPanel');
      const clList = document.getElementById('clTaskList');
      const clProgText = document.getElementById('clProgressText');
      const clProgFill = document.getElementById('clProgressFill');
      const clAddForm = document.getElementById('clAddForm');
      const clAddInput = document.getElementById('clAddInput');
      const stats = document.getElementById('noteStats');
      const editTab = document.getElementById('noteEditTab');
      const prevTab = document.getElementById('notePreviewTab');
      const clTab = document.getElementById('noteChecklistTab');
      const exportBtn = document.getElementById('noteExportBtn');
      const folderLabel = document.getElementById('noteFolderLabel');
      const folderBtns = document.querySelectorAll('[data-nfolder]');

      const folderState = decodeNoteFolders(state.noteText);
      let activeMode = 'edit';

      const updateStats = () => {
        const text = ta.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        stats.textContent = `${words} words · ${text.length} chars`;
      };

      const parseChecklistLines = (md) => {
        const lines = md.split('\n');
        const items = [];
        lines.forEach((line, idx) => {
          const mTask = line.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
          if (mTask) {
            items.push({ lineIdx: idx, checked: mTask[1].toLowerCase() === 'x', text: mTask[2] });
            return;
          }
          const mBullet = line.match(/^\s*[-*]\s+(.*)$/);
          if (mBullet && mBullet[1].trim()) {
            items.push({ lineIdx: idx, checked: false, text: mBullet[1] });
          }
        });
        return { lines, items };
      };

      const renderChecklist = () => {
        const { items } = parseChecklistLines(ta.value);
        const doneCount = items.filter((t) => t.checked).length;
        const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
        clProgText.textContent = `${doneCount} / ${items.length} done · ${pct}%`;
        clProgFill.style.width = `${pct}%`;
        clList.innerHTML = items.length
          ? items.map((t) => `
              <div class="cl-task-row ${t.checked ? 'done' : ''}">
                <label>
                  <input type="checkbox" data-cl-toggle="${t.lineIdx}" ${t.checked ? 'checked' : ''} />
                  <span>${escapeHTML(t.text)}</span>
                </label>
                <button type="button" class="bm-del" data-cl-del="${t.lineIdx}" aria-label="Delete task">&times;</button>
              </div>
            `).join('')
          : `<p class="dash-empty" style="margin:6px 0">No tasks in this folder yet. Add one below!</p>`;
      };

      const syncNoteText = () => {
        folderState.folders[folderState.active] = ta.value;
        state.noteText = encodeNoteFolders(folderState);
        saveState();
        updateStats();
        if (activeMode === 'preview') prev.innerHTML = renderMarkdownSafe(ta.value, escapeHTML);
        if (activeMode === 'checklist') renderChecklist();
      };

      const setMode = (mode) => {
        activeMode = mode;
        editTab.classList.toggle('active', mode === 'edit');
        prevTab.classList.toggle('active', mode === 'preview');
        clTab.classList.toggle('active', mode === 'checklist');
        ta.hidden = mode !== 'edit';
        prev.hidden = mode !== 'preview';
        clPanel.hidden = mode !== 'checklist';
        if (mode === 'preview') prev.innerHTML = renderMarkdownSafe(ta.value, escapeHTML);
        if (mode === 'checklist') renderChecklist();
      };

      updateStats();

      folderBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          folderState.folders[folderState.active] = ta.value;
          folderState.active = btn.dataset.nfolder;
          folderBtns.forEach((b) => b.classList.toggle('active', b === btn));
          ta.value = folderState.folders[folderState.active] || '';
          folderLabel.textContent = `Folder: ${folderState.active}`;
          state.noteText = encodeNoteFolders(folderState);
          saveState();
          updateStats();
          if (folderState.active === 'Tasks') {
            setMode('checklist');
          } else if (activeMode === 'preview') {
            prev.innerHTML = renderMarkdownSafe(ta.value, escapeHTML);
          } else if (activeMode === 'checklist') {
            renderChecklist();
          }
        });
      });

      ta.addEventListener('input', syncNoteText);
      editTab.addEventListener('click', () => setMode('edit'));
      prevTab.addEventListener('click', () => setMode('preview'));
      clTab.addEventListener('click', () => setMode('checklist'));

      clList.addEventListener('change', (e) => {
        const box = e.target.closest('[data-cl-toggle]');
        if (!box) return;
        const lineIdx = Number(box.dataset.clToggle);
        const lines = ta.value.split('\n');
        const line = lines[lineIdx];
        if (typeof line !== 'string') return;
        if (/^\s*[-*]\s+\[[ xX]\]\s+/.test(line)) {
          lines[lineIdx] = line.replace(/\[([ xX])\]/, box.checked ? '[x]' : '[ ]');
        } else {
          lines[lineIdx] = line.replace(/^(\s*[-*]\s+)/, box.checked ? '$1[x] ' : '$1[ ] ');
        }
        ta.value = lines.join('\n');
        playSfx(state, box.checked ? 640 : 420, 0.05, 'sine', 0.04);
        syncNoteText();
      });

      clList.addEventListener('click', (e) => {
        const del = e.target.closest('[data-cl-del]');
        if (!del) return;
        const lineIdx = Number(del.dataset.clDel);
        const lines = ta.value.split('\n');
        lines.splice(lineIdx, 1);
        ta.value = lines.join('\n');
        syncNoteText();
      });

      clAddForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = clAddInput.value.trim();
        if (!text) return;
        const prefix = ta.value.trim().length ? '\n' : `# ${folderState.active}\n\n`;
        ta.value = `${ta.value.replace(/\s*$/, '')}${prefix}- [ ] ${text}`;
        clAddInput.value = '';
        playSfx(state, 560, 0.05, 'triangle', 0.04);
        syncNoteText();
      });

      exportBtn.addEventListener('click', () => {
        const blob = new Blob([ta.value], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nova-${folderState.active.toLowerCase()}.md`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported nova-${folderState.active.toLowerCase()}.md`, 'success');
      });

      if (folderState.active === 'Tasks') {
        setMode('checklist');
      }
    }

    if (sb === 'orbit') {
      const canvas = document.getElementById('orbitCanvas');
      const ctx2d = canvas.getContext('2d');
      const overlay = document.getElementById('orbitOverlay');
      const startBtn = document.getElementById('orbitStartBtn');
      const scoreEl = document.getElementById('orbitScore');
      const bestEl = document.getElementById('orbitBest');
      const leftBtn = document.getElementById('orbitLeftBtn');
      const rightBtn = document.getElementById('orbitRightBtn');
      const sfxBtn = document.getElementById('orbitSfxBtn');
      const diffBtns = document.querySelectorAll('[data-odiff]');

      const ODIFF = {
        easy: { spawn: 24, baseSpeed: 2.0 },
        normal: { spawn: 18, baseSpeed: 2.6 },
        pro: { spawn: 12, baseSpeed: 3.5 }
      };
      let oDiff = 'normal';

      sfxBtn.addEventListener('click', () => {
        state.sfxMuted = !state.sfxMuted;
        saveState();
        sfxBtn.textContent = state.sfxMuted ? '🔇 SFX Off' : '🔊 SFX On';
      });
      diffBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          diffBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          oDiff = btn.dataset.odiff;
        });
      });

      let running = false;
      let rafId = null;
      let shipX = canvas.width / 2;
      let vx = 0;
      let score = 0;
      let rocks = [];
      let tick = 0;
      const keys = { left: false, right: false };

      const drawBackdrop = () => {
        ctx2d.fillStyle = '#040717';
        ctx2d.fillRect(0, 0, canvas.width, canvas.height);
        ctx2d.fillStyle = 'rgba(200,230,255,0.45)';
        for (let i = 0; i < 24; i++) {
          const sx = (i * 83 + tick * 0.4) % canvas.width;
          const sy = (i * 47 + tick * 1.4) % canvas.height;
          ctx2d.fillRect(sx, sy, 2, 2);
        }
      };

      const drawShip = () => {
        ctx2d.save();
        ctx2d.translate(shipX, canvas.height - 26);
        ctx2d.fillStyle = '#38f6ff';
        ctx2d.beginPath();
        ctx2d.moveTo(0, -14);
        ctx2d.lineTo(11, 10);
        ctx2d.lineTo(0, 5);
        ctx2d.lineTo(-11, 10);
        ctx2d.closePath();
        ctx2d.fill();
        ctx2d.restore();
      };

      const endGame = () => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        playSfx(state, 180, 0.28, 'sawtooth', 0.08);
        if (score > (state.orbitBest || 0)) {
          state.orbitBest = score;
          bestEl.textContent = String(score);
          saveState();
        }
        overlay.style.display = 'grid';
        startBtn.textContent = `Fly Again (Score: ${score})`;
        showToast(`Orbit run ended! Score: ${score}`, 'info');
      };

      const loop = () => {
        if (!running) return;
        tick += 1;
        if (keys.left) vx = -5.6;
        else if (keys.right) vx = 5.6;
        else vx *= 0.82;
        shipX = Math.max(18, Math.min(canvas.width - 18, shipX + vx));

        const cfg = ODIFF[oDiff];
        if (tick % cfg.spawn === 0) {
          rocks.push({
            x: 16 + Math.random() * (canvas.width - 32),
            y: -14,
            r: 8 + Math.random() * 11,
            speed: cfg.baseSpeed + Math.random() * 2.0 + score * 0.015
          });
        }

        drawBackdrop();
        for (let i = rocks.length - 1; i >= 0; i--) {
          const rock = rocks[i];
          rock.y += rock.speed;
          ctx2d.fillStyle = '#a855f7';
          ctx2d.beginPath();
          ctx2d.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.strokeStyle = '#38f6ff';
          ctx2d.lineWidth = 1.4;
          ctx2d.stroke();

          const dx = rock.x - shipX;
          const dy = rock.y - (canvas.height - 26);
          if (Math.hypot(dx, dy) < rock.r + 8) {
            endGame();
            return;
          }
          if (rock.y > canvas.height + 24) {
            rocks.splice(i, 1);
            score += 1;
            scoreEl.textContent = String(score);
          }
        }
        drawShip();
        rafId = requestAnimationFrame(loop);
      };

      const onKeyDown = (e) => {
        if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = true;
        if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = true;
      };
      const onKeyUp = (e) => {
        if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = false;
        if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = false;
      };
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      onCleanup(() => {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      });

      const bindHold = (btn, dir) => {
        const down = () => { keys[dir] = true; };
        const up = () => { keys[dir] = false; };
        btn.addEventListener('mousedown', down);
        btn.addEventListener('mouseup', up);
        btn.addEventListener('mouseleave', up);
        btn.addEventListener('touchstart', (e) => { e.preventDefault(); down(); }, { passive: false });
        btn.addEventListener('touchend', up);
      };
      bindHold(leftBtn, 'left');
      bindHold(rightBtn, 'right');

      drawBackdrop();
      drawShip();

      startBtn.addEventListener('click', () => {
        running = true;
        score = 0;
        tick = 0;
        rocks = [];
        shipX = canvas.width / 2;
        scoreEl.textContent = '0';
        overlay.style.display = 'none';
        logActivity(item, 'Played Orbit Runner');
        loop();
      });
    }

    if (sb === 'codepad') {
      const input = document.getElementById('codeInput');
      const output = document.getElementById('codeOutput');
      const runBtn = document.getElementById('codeRunBtn');
      const resetBtn = document.getElementById('codeResetBtn');

      const run = () => {
        state.codeSnippet = input.value;
        saveState();
        output.srcdoc = input.value;
      };
      run();
      runBtn.addEventListener('click', () => {
        run();
        showToast('Preview updated!', 'success');
      });
      resetBtn.addEventListener('click', () => {
        input.value = DEFAULT_CODE;
        run();
        showToast('Reset to starter snippet', 'info');
      });
    }

    if (sb === 'chroma') {
      const c1 = document.getElementById('chromaC1');
      const c2 = document.getElementById('chromaC2');
      const angle = document.getElementById('chromaAngle');
      const angleVal = document.getElementById('chromaAngleVal');
      const preview = document.getElementById('chromaPreview');
      const cssOut = document.getElementById('chromaCss');
      const copyBtn = document.getElementById('chromaCopyBtn');
      const randBtn = document.getElementById('chromaRandBtn');

      const presets = [
        ['#9333ea', '#22d3ee', 135],
        ['#2563eb', '#f43f5e', 120],
        ['#10b981', '#0ea5e9', 90],
        ['#f97316', '#ec4899', 145],
        ['#6366f1', '#a855f7', 110]
      ];

      const update = () => {
        const grad = `linear-gradient(${angle.value}deg, ${c1.value}, ${c2.value})`;
        preview.style.background = grad;
        angleVal.innerHTML = `${angle.value}&deg;`;
        cssOut.value = `background: ${grad};`;
        state.chroma = { c1: c1.value, c2: c2.value, angle: Number(angle.value) };
        saveState();
      };

      [c1, c2, angle].forEach((inp) => inp.addEventListener('input', update));
      randBtn.addEventListener('click', () => {
        const [a, b, deg] = presets[Math.floor(Math.random() * presets.length)];
        c1.value = a;
        c2.value = b;
        angle.value = String(deg);
        update();
      });
      copyBtn.addEventListener('click', () => copyText(cssOut.value, showToast, 'CSS gradient copied!'));
    }

    if (sb === 'synth') {
      const bars = document.getElementById('synthBars');
      const status = document.getElementById('synthStatus');
      const toggle = document.getElementById('synthToggleBtn');
      const vol = document.getElementById('synthVol');
      const moodBtns = document.querySelectorAll('[data-mood]');

      const MOODS = {
        nebula: [130.81, 196.0, 261.63],
        lofi: [110.0, 164.81, 220.0],
        orbit: [98.0, 146.83, 196.0]
      };

      let audioCtx = null;
      let masterGain = null;
      let oscs = [];
      let playing = false;
      let currentMood = 'nebula';

      const stopAudio = () => {
        oscs.forEach((o) => {
          try { o.stop(); o.disconnect(); } catch { /* noop */ }
        });
        oscs = [];
        if (audioCtx) {
          audioCtx.close().catch(() => {});
          audioCtx = null;
        }
        playing = false;
        bars.classList.remove('playing');
        toggle.textContent = 'Play Synth';
        status.textContent = 'Paused';
      };

      const startAudio = () => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) {
          showToast('Web Audio API not supported in this browser.', 'info');
          return;
        }
        stopAudio();
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = (Number(vol.value) / 100) * 0.14;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 620;
        filter.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        oscs = MOODS[currentMood].map((freq, i) => {
          const osc = audioCtx.createOscillator();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          osc.detune.value = (i - 1) * 6;
          osc.connect(filter);
          osc.start();
          return osc;
        });

        playing = true;
        bars.classList.add('playing');
        toggle.textContent = 'Stop Synth';
        status.textContent = `Playing · ${currentMood}`;
        logActivity(item, `Played ${currentMood} synth`);
      };

      toggle.addEventListener('click', () => (playing ? stopAudio() : startAudio()));
      vol.addEventListener('input', () => {
        if (masterGain) masterGain.gain.value = (Number(vol.value) / 100) * 0.14;
      });
      moodBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          moodBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          currentMood = btn.dataset.mood;
          if (playing) startAudio();
        });
      });

      onCleanup(stopAudio);
    }

    if (sb === 'vault') {
      const list = document.getElementById('vaultList');
      const form = document.getElementById('vaultForm');
      if (!Array.isArray(state.vault)) {
        state.vault = [{ label: 'Sample Note', value: encodeDemo('RKS-DEMO-2026') }];
      }
      const revealed = new Set();

      const renderVault = () => {
        list.innerHTML = state.vault.length
          ? state.vault.map((entry, i) => {
              const show = revealed.has(i);
              const val = show ? decodeDemo(entry.value) : '••••••••••';
              return `<div class="sb-list-item">
                <div class="sb-list-meta"><strong>${escapeHTML(entry.label)}</strong><span>${escapeHTML(val)}</span></div>
                <div class="sb-row">
                  <button type="button" class="sb-btn ghost" data-v-toggle="${i}">${show ? 'Hide' : 'Show'}</button>
                  <button type="button" class="sb-btn" data-v-copy="${i}">Copy</button>
                  <button type="button" class="sb-btn danger" data-v-del="${i}">&times;</button>
                </div>
              </div>`;
            }).join('')
          : `<span class="sb-stats">Locker is empty — add a local demo entry below.</span>`;
      };
      renderVault();

      list.addEventListener('click', (e) => {
        const t = e.target.closest('[data-v-toggle]');
        if (t) {
          const i = Number(t.dataset.vToggle);
          revealed.has(i) ? revealed.delete(i) : revealed.add(i);
          renderVault();
          return;
        }
        const c = e.target.closest('[data-v-copy]');
        if (c) {
          copyText(decodeDemo(state.vault[Number(c.dataset.vCopy)].value), showToast, 'Secret copied!');
          return;
        }
        const d = e.target.closest('[data-v-del]');
        if (d) {
          const i = Number(d.dataset.vDel);
          state.vault.splice(i, 1);
          revealed.clear();
          saveState();
          renderVault();
        }
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const label = document.getElementById('vaultLabel').value.trim();
        const secret = document.getElementById('vaultSecret').value.trim();
        if (!label || !secret) return;
        state.vault.push({ label, value: encodeDemo(secret) });
        saveState();
        form.reset();
        renderVault();
        showToast(`Stored "${label}" locally`, 'success');
      });
    }

    if (sb === 'drive') {
      const drop = document.getElementById('driveDrop');
      const input = document.getElementById('driveInput');
      const list = document.getElementById('driveList');
      const count = document.getElementById('driveCount');
      const preview = document.getElementById('drivePreview');

      if (!Array.isArray(state.driveFiles)) {
        state.driveFiles = [{ name: 'release-notes.txt', size: 1240, type: 'text/plain', demo: true }];
      }
      const sessionFiles = new Map();

      const renderDrive = () => {
        count.textContent = `${state.driveFiles.length} ${state.driveFiles.length === 1 ? 'file' : 'files'}`;
        list.innerHTML = state.driveFiles.map((f, i) => `
          <div class="sb-list-item">
            <div class="sb-list-meta"><strong>${escapeHTML(f.name)}</strong><span>${escapeHTML(f.type || 'file')} &middot; ${formatBytes(f.size)}</span></div>
            <div class="sb-row">
              <button type="button" class="sb-btn ghost" data-d-prev="${i}">Preview</button>
              <button type="button" class="sb-btn danger" data-d-del="${i}">&times;</button>
            </div>
          </div>`).join('');
      };
      renderDrive();

      const addFiles = (files) => {
        for (const file of files) {
          sessionFiles.set(file.name, file);
          state.driveFiles.unshift({ name: file.name, size: file.size, type: file.type || 'file' });
        }
        state.driveFiles = state.driveFiles.slice(0, 10);
        saveState();
        renderDrive();
        showToast(`Stashed ${files.length} file(s)`, 'success');
      };

      drop.addEventListener('click', () => input.click());
      input.addEventListener('change', () => {
        if (input.files && input.files.length) addFiles(input.files);
      });
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('drag-over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('drag-over'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('drag-over');
        if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
      });

      list.addEventListener('click', (e) => {
        const d = e.target.closest('[data-d-del]');
        if (d) {
          state.driveFiles.splice(Number(d.dataset.dDel), 1);
          saveState();
          renderDrive();
          preview.hidden = true;
          return;
        }
        const p = e.target.closest('[data-d-prev]');
        if (!p) return;
        const meta = state.driveFiles[Number(p.dataset.dPrev)];
        const file = sessionFiles.get(meta.name);
        preview.hidden = false;
        if (meta.demo) {
          preview.textContent = 'RKS UseVerse v4.9.1 — All 15 interactive apps, games & tools ready offline.';
        } else if (file && file.type.startsWith('image/')) {
          const url = URL.createObjectURL(file);
          preview.innerHTML = `<img src="${url}" alt="${escapeHTML(meta.name)}" />`;
          onCleanup(() => URL.revokeObjectURL(url));
        } else if (file && (file.type.startsWith('text/') || /\.(md|json|js|css|html)$/i.test(file.name))) {
          const reader = new FileReader();
          reader.onload = () => { preview.textContent = String(reader.result).slice(0, 600); };
          reader.readAsText(file);
        } else {
          preview.textContent = `${meta.name} (${formatBytes(meta.size)}) — metadata saved in session.`;
        }
      });
    }

    if (sb === 'memory') {
      const grid = document.getElementById('memGrid');
      const movesEl = document.getElementById('memMoves');
      const timeEl = document.getElementById('memTime');
      const bestEl = document.getElementById('memBest');
      const statusEl = document.getElementById('memStatus');
      const resetBtn = document.getElementById('memResetBtn');
      const sfxBtn = document.getElementById('memSfxBtn');
      const diffBtns = document.querySelectorAll('[data-mdiff]');
      const SYMBOLS = ['🚀', '🪐', '⭐', '🌙', '☄️', '🛸', '🌌', '🛰️', '✨', '🔭'];
      const DIFF = {
        easy: { pairs: 6, cols: 4 },
        normal: { pairs: 8, cols: 4 },
        pro: { pairs: 10, cols: 5 }
      };
      state.memBest = state.memBest && typeof state.memBest === 'object' ? state.memBest : {};
      let diff = 'normal';
      let deck = [];
      let flipped = [];
      let matched = 0;
      let moves = 0;
      let secs = 0;
      let lock = false;
      let timer = null;
      let flipTimer = null;

      onCleanup(() => {
        if (timer) clearInterval(timer);
        if (flipTimer) clearTimeout(flipTimer);
      });

      const updateBest = () => {
        const b = state.memBest[diff];
        bestEl.textContent = b ? `${b} moves` : '—';
      };

      const startTimer = () => {
        if (timer) return;
        timer = setInterval(() => {
          secs += 1;
          timeEl.textContent = `${secs}s`;
        }, 1000);
      };

      const buildDeck = () => {
        if (timer) { clearInterval(timer); timer = null; }
        if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
        const cfg = DIFF[diff];
        const chosen = SYMBOLS.slice(0, cfg.pairs);
        deck = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
        flipped = [];
        matched = 0;
        moves = 0;
        secs = 0;
        lock = false;
        movesEl.textContent = '0';
        timeEl.textContent = '0s';
        statusEl.textContent = `Find all ${cfg.pairs} cosmic pairs!`;
        updateBest();
        grid.className = cfg.cols === 5 ? 'mem-grid cols-5' : 'mem-grid';
        grid.innerHTML = deck.map((_, i) => `
          <button type="button" class="mem-card" data-mi="${i}" aria-label="Memory tile ${i + 1}">
            <span class="mem-card-back">&#10022;</span>
          </button>
        `).join('');
      };

      diffBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          diffBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          diff = btn.dataset.mdiff;
          buildDeck();
        });
      });

      sfxBtn.addEventListener('click', () => {
        state.sfxMuted = !state.sfxMuted;
        sfxBtn.textContent = state.sfxMuted ? 'SFX Off' : 'SFX On';
        saveState();
      });

      resetBtn.addEventListener('click', () => {
        buildDeck();
        playSfx(state, 520, 0.06, 'sine', 0.05);
      });

      grid.addEventListener('click', (e) => {
        const card = e.target.closest('.mem-card');
        if (!card || lock || card.classList.contains('revealed') || card.classList.contains('matched')) return;
        startTimer();
        const idx = Number(card.dataset.mi);
        card.classList.add('revealed');
        card.textContent = deck[idx];
        flipped.push({ card, idx });
        playSfx(state, 440, 0.05, 'triangle', 0.05);

        if (flipped.length === 2) {
          moves += 1;
          movesEl.textContent = String(moves);
          const [a, b] = flipped;
          if (deck[a.idx] === deck[b.idx]) {
            a.card.classList.add('matched');
            b.card.classList.add('matched');
            flipped = [];
            matched += 1;
            playSfx(state, 680, 0.1, 'sine', 0.07);
            if (matched === DIFF[diff].pairs) {
              if (timer) { clearInterval(timer); timer = null; }
              const prev = state.memBest[diff];
              if (!prev || moves < prev) {
                state.memBest[diff] = moves;
                updateBest();
                saveState();
              }
              statusEl.textContent = `Cleared ${diff} in ${moves} moves (${secs}s)!`;
              logActivity(item, `Cleared Cosmic Memory (${diff}, ${moves} moves)`);
              showToast(`Cosmic Memory cleared in ${moves} moves!`, 'success');
            }
          } else {
            lock = true;
            flipTimer = setTimeout(() => {
              a.card.classList.remove('revealed');
              b.card.classList.remove('revealed');
              a.card.innerHTML = '<span class="mem-card-back">&#10022;</span>';
              b.card.innerHTML = '<span class="mem-card-back">&#10022;</span>';
              flipped = [];
              lock = false;
            }, 620);
          }
        }
      });

      buildDeck();
    }

    if (sb === 'typer') {
      const promptEl = document.getElementById('typerPrompt');
      const inputEl = document.getElementById('typerInput');
      const wpmEl = document.getElementById('typerWpm');
      const accEl = document.getElementById('typerAcc');
      const bestEl = document.getElementById('typerBest');
      const timeEl = document.getElementById('typerTime');
      const comboEl = document.getElementById('typerCombo');
      const statusEl = document.getElementById('typerStatus');
      const startBtn = document.getElementById('typerStartBtn');
      const sfxBtn = document.getElementById('typerSfxBtn');
      const diffBtns = document.querySelectorAll('[data-tdiff]');

      const TDIFF = {
        easy: {
          secs: 30,
          pool: ['orbit', 'comet', 'lunar', 'nova', 'pulse', 'spark', 'craft', 'cloud', 'prism', 'laser', 'star', 'solar', 'astro', 'glow', 'swift', 'quest']
        },
        normal: {
          secs: 45,
          pool: [
            'launch your next cosmic app',
            'build fast with clean code',
            'explore stars and galaxies',
            'save notes across every device',
            'orbit past incoming asteroids',
            'design crisp dark mode cards'
          ]
        },
        pro: {
          secs: 60,
          pool: [
            'const launch = () => orbit.boost(9000);',
            'firestore rules enforce least privilege',
            'service workers cache offline shells fast',
            'encode utf8 strings safely into base64',
            'deep links open exact pro tools tabs'
          ]
        }
      };

      state.typerBest = state.typerBest && typeof state.typerBest === 'object' ? state.typerBest : {};
      let diff = 'easy';
      let currentTarget = '';
      let timer = null;
      let secsLeft = TDIFF.easy.secs;
      let startedAt = 0;
      let correctChars = 0;
      let totalTyped = 0;
      let combo = 0;
      let active = false;

      onCleanup(() => { if (timer) clearInterval(timer); });

      const updateBest = () => {
        const b = state.typerBest[diff];
        bestEl.textContent = b ? `${b} WPM` : '—';
      };

      const pickPrompt = () => {
        const pool = TDIFF[diff].pool;
        let next = pool[Math.floor(Math.random() * pool.length)];
        if (pool.length > 1 && next === currentTarget) {
          next = pool[(pool.indexOf(next) + 1) % pool.length];
        }
        currentTarget = next;
        renderPrompt('');
      };

      const renderPrompt = (typed) => {
        let html = '';
        for (let i = 0; i < currentTarget.length; i += 1) {
          const ch = escapeHTML(currentTarget[i]);
          if (i < typed.length) {
            html += `<span class="${typed[i] === currentTarget[i] ? 'typer-ok' : 'typer-bad'}">${ch}</span>`;
          } else if (i === typed.length) {
            html += `<span class="typer-cur">${ch}</span>`;
          } else {
            html += ch;
          }
        }
        promptEl.innerHTML = html;
      };

      const updateMetrics = () => {
        const elapsedMin = Math.max((Date.now() - startedAt) / 60000, 1 / 60);
        const wpm = Math.round((correctChars / 5) / elapsedMin);
        const acc = totalTyped ? Math.round((correctChars / totalTyped) * 100) : 100;
        wpmEl.textContent = String(wpm);
        accEl.textContent = `${acc}%`;
        comboEl.textContent = String(combo);
        return wpm;
      };

      const finishRound = () => {
        active = false;
        if (timer) { clearInterval(timer); timer = null; }
        inputEl.disabled = true;
        const finalWpm = updateMetrics();
        const prev = state.typerBest[diff];
        if (!prev || finalWpm > prev) {
          state.typerBest[diff] = finalWpm;
          updateBest();
          saveState();
        }
        startBtn.textContent = 'Play Again';
        statusEl.textContent = `Time's up! ${finalWpm} WPM · ${accEl.textContent} accuracy · Combo ${combo}`;
        playSfx(state, 520, 0.16, 'triangle', 0.06);
        logActivity(item, `Star Typer (${diff}): ${finalWpm} WPM`);
        showToast(`Star Typer finished — ${finalWpm} WPM!`, 'success');
      };

      diffBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          diffBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          diff = btn.dataset.tdiff;
          if (timer) { clearInterval(timer); timer = null; }
          active = false;
          inputEl.disabled = true;
          inputEl.value = '';
          secsLeft = TDIFF[diff].secs;
          timeEl.textContent = `${secsLeft}s`;
          startBtn.textContent = 'Start';
          promptEl.innerHTML = 'Press <strong>Start</strong> and type the cosmic words as fast as you can!';
          updateBest();
        });
      });

      sfxBtn.addEventListener('click', () => {
        state.sfxMuted = !state.sfxMuted;
        sfxBtn.textContent = state.sfxMuted ? 'SFX Off' : 'SFX On';
        saveState();
      });

      startBtn.addEventListener('click', () => {
        if (timer) clearInterval(timer);
        active = true;
        correctChars = 0;
        totalTyped = 0;
        combo = 0;
        secsLeft = TDIFF[diff].secs;
        startedAt = Date.now();
        wpmEl.textContent = '0';
        accEl.textContent = '100%';
        comboEl.textContent = '0';
        timeEl.textContent = `${secsLeft}s`;
        statusEl.innerHTML = 'Combo: <strong id="typerCombo">0</strong> &middot; Clear prompts to keep your streak alive.';
        startBtn.textContent = 'Restart';
        inputEl.disabled = false;
        inputEl.value = '';
        pickPrompt();
        inputEl.focus();
        playSfx(state, 640, 0.08, 'sine', 0.06);

        timer = setInterval(() => {
          secsLeft -= 1;
          timeEl.textContent = `${secsLeft}s`;
          updateMetrics();
          if (secsLeft <= 0) finishRound();
        }, 1000);
      });

      inputEl.addEventListener('input', () => {
        if (!active) return;
        const val = inputEl.value;
        const idx = val.length - 1;
        if (idx >= 0) {
          totalTyped += 1;
          if (val[idx] === currentTarget[idx]) {
            correctChars += 1;
            playSfx(state, 520 + Math.min(combo, 10) * 20, 0.03, 'sine', 0.03);
          } else {
            combo = 0;
            playSfx(state, 210, 0.05, 'sawtooth', 0.03);
          }
        }
        renderPrompt(val);
        updateMetrics();
        if (val === currentTarget) {
          combo += 1;
          const comboNode = document.getElementById('typerCombo');
          if (comboNode) comboNode.textContent = String(combo);
          playSfx(state, 740, 0.08, 'triangle', 0.06);
          inputEl.value = '';
          pickPrompt();
        }
      });

      updateBest();
    }

    if (sb === 'budget') {
      const SCREENS = {
        home: {
          title: 'Monthly Home Dashboard',
          desc: 'Budget progress bars, kitchen/home/savings cards, and quick-add expense buttons — all offline on your phone.',
          webp: 'assets/fb-home.webp',
          jpg: 'assets/fb-home.jpg',
          alt: 'RKS Family Budget Book Home screen',
          h: 1493
        },
        trends: {
          title: '6-Month & 1-Year Trends',
          desc: 'Visual charts comparing monthly spending, savings milestones, and category breakdowns at a glance.',
          webp: 'assets/fb-trends.webp',
          jpg: 'assets/fb-trends.jpg',
          alt: 'RKS Family Budget Book Trends screen',
          h: 1499
        },
        history: {
          title: 'Searchable Expense History',
          desc: 'Filter records by month or category, attach receipt photos, and edit household entries anytime offline.',
          webp: 'assets/fb-history.webp',
          jpg: 'assets/fb-history.jpg',
          alt: 'RKS Family Budget Book History screen',
          h: 1493
        },
        backup: {
          title: 'CSV Backup & Restore',
          desc: 'Export or restore your full family ledger locally with monthly backup reminders and zero cloud uploads.',
          webp: 'assets/fb-backup.webp',
          jpg: 'assets/fb-backup.jpg',
          alt: 'RKS Family Budget Book Backup screen',
          h: 1480
        }
      };

      const webpEl = document.getElementById('fbScreenWebp');
      const imgEl = document.getElementById('fbScreenImg');
      const titleEl = document.getElementById('fbScreenTitle');
      const descEl = document.getElementById('fbScreenDesc');
      const tabBtns = document.querySelectorAll('[data-fb-screen]');

      tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const data = SCREENS[btn.dataset.fbScreen];
          if (!data) return;
          if (webpEl) webpEl.srcset = data.webp;
          if (imgEl) {
            imgEl.src = data.jpg;
            imgEl.alt = data.alt;
            imgEl.height = data.h;
          }
          if (titleEl) titleEl.textContent = data.title;
          if (descEl) descEl.textContent = data.desc;
          tabBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
          });
        });
      });

      const copyBtn = document.getElementById('copyBudgetShaBtn');
      const shaEl = document.getElementById('budgetShaVal');
      if (copyBtn && shaEl) {
        copyBtn.addEventListener('click', async () => {
          const hash = shaEl.textContent.trim();
          let copied = false;
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(hash);
              copied = true;
            }
          } catch (_) {}
          if (!copied) {
            const ta = document.createElement('textarea');
            ta.value = hash;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { copied = document.execCommand('copy'); } catch (_) {}
            document.body.removeChild(ta);
          }
          if (copied) {
            copyBtn.textContent = 'Copied ✓';
            showToast('SHA-256 checksum copied to clipboard.');
            setTimeout(() => { copyBtn.textContent = 'Copy Hash'; }, 1600);
          } else {
            showToast('Select and copy the SHA-256 hash manually.');
          }
        });
      }

      const siteBtn = document.getElementById('openBudgetSiteBtn');
      const apkBtn = document.getElementById('dlBudgetApkBtn');
      const privacyBtn = document.getElementById('openBudgetPrivacyBtn');
      if (siteBtn) siteBtn.addEventListener('click', () => logActivity(item, 'Visited Official Site'));
      if (apkBtn) apkBtn.addEventListener('click', () => logActivity(item, 'Downloaded APK v1.4'));
      if (privacyBtn) privacyBtn.addEventListener('click', () => logActivity(item, 'Viewed Privacy Policy'));
    }

    if (sb === 'reaction') {
      const pad = document.getElementById('rxPad');
      const bestEl = document.getElementById('rxBest');
      const avgEl = document.getElementById('rxAvg');
      const rankEl = document.getElementById('rxRank');

      let phase = 'idle'; // idle | waiting | ready | result
      let waitTimer = null;
      let startAt = 0;
      const runs = [];

      onCleanup(() => { if (waitTimer) clearTimeout(waitTimer); });

      const rankFor = (ms) => {
        if (ms < 190) return 'Cosmic Reflex! ⚡';
        if (ms < 250) return 'Light Speed Pilot!';
        if (ms < 320) return 'Sharp & Steady';
        return 'Warm-Up Pace — try again!';
      };

      pad.addEventListener('click', () => {
        if (phase === 'idle' || phase === 'result') {
          phase = 'waiting';
          pad.className = 'reaction-pad waiting';
          pad.textContent = 'Hold... Wait for Green';
          const delay = 1400 + Math.random() * 2200;
          waitTimer = setTimeout(() => {
            phase = 'ready';
            startAt = performance.now();
            pad.className = 'reaction-pad ready';
            pad.textContent = 'CLICK NOW!';
          }, delay);
          return;
        }
        if (phase === 'waiting') {
          clearTimeout(waitTimer);
          phase = 'result';
          pad.className = 'reaction-pad idle';
          pad.textContent = 'Too Soon! Click to Retry';
          rankEl.textContent = 'Anticipation penalty — wait for green.';
          return;
        }
        if (phase === 'ready') {
          const ms = Math.round(performance.now() - startAt);
          phase = 'result';
          runs.unshift(ms);
          if (runs.length > 5) runs.pop();
          const avg = Math.round(runs.reduce((a, b) => a + b, 0) / runs.length);
          avgEl.textContent = `${avg} ms`;
          if (!state.rxBest || ms < state.rxBest) {
            state.rxBest = ms;
            bestEl.textContent = `${ms} ms`;
            saveState();
          }
          pad.className = 'reaction-pad result';
          pad.textContent = `${ms} ms — Click to Go Again`;
          rankEl.textContent = rankFor(ms);
          logActivity(item, `Reaction test: ${ms} ms`);
        }
      });
    }

    return () => {
      for (const fn of cleanups) {
        try { fn(); } catch { /* noop */ }
      }
    };
  };

  window.RksSandboxes = { build, wire };
})();
