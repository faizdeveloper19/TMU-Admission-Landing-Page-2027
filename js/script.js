/* ================= LANDING SECTION: image transition ================= */
(() => {
    const stage = document.getElementById('stage');
    if (!stage) return;

    /* ===== TRANSITION SETTINGS: START (all times in milliseconds) ===== */
    const SETTINGS = {
        interval: 4600,   // time each slide stays before auto-advancing
        direction: 1,      // 1 = new image enters from the right, -1 = from the left

        imageIn: 770,  // incoming portrait: movement duration
        imageInDelay: 200,  // incoming portrait: wait so the outgoing one clears first
        imageOut: 420,  // outgoing portrait: movement duration
        shift: '11%', // how far portraits slide (of their own width)
        scaleIn: 0.94,  // incoming starts at this scale and settles to 1
        scaleOut: 0.95,  // outgoing shrinks to this scale while leaving
        easeIn: 'cubic-bezier(.22,1,.36,1)',   // incoming: quick start, soft landing
        easeOut: 'cubic-bezier(.55,.05,.75,.4)', // outgoing: gentle start, clean exit

        ringTurn: 900,   // circular background: time to turn one step
        ringEase: 'cubic-bezier(.65,0,.2,1)',

        textIn: 500,   // headline line rises in
        textInDelay: 200,
        textMarkIn: 420,   // gold highlight sweep
        textMarkDelay: 620,
        textOut: 300    // old headline exits
    };
    /* ===== TRANSITION SETTINGS: END ===== */

    /* ===== IMAGE TRANSITION JAVASCRIPT: START ===== */
    const copies = [...stage.querySelectorAll('.copy')];
    const students = [...stage.querySelectorAll('.student')];
    const dots = [...stage.querySelectorAll('.dots button')];
    const N = students.length;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const T = reduced ? { ...SETTINGS, interval: 7000, imageIn: 0, imageInDelay: 0, imageOut: 0, ringTurn: 0, textIn: 0, textInDelay: 0, textMarkIn: 0, textMarkDelay: 0, textOut: 0 } : SETTINGS;
    const ms = (n) => n + 'ms';
    let index = 0, turns = 0, busy = false, inView = true, timer = 0, started = false;

    /* Publish settings to CSS */
    const vars = {
        '--dur': ms(T.interval), '--tr-dir': T.direction, '--tr-shift': T.shift,
        '--tr-in': ms(T.imageIn), '--tr-in-delay': ms(T.imageInDelay), '--tr-out': ms(T.imageOut),
        '--tr-scale-in': T.scaleIn, '--tr-scale-out': T.scaleOut, '--tr-ease-in': T.easeIn, '--tr-ease-out': T.easeOut,
        '--tr-ring': ms(T.ringTurn), '--tr-ring-ease': T.ringEase,
        '--tr-text-in': ms(T.textIn), '--tr-text-delay': ms(T.textInDelay),
        '--tr-mark-in': ms(T.textMarkIn), '--tr-mark-delay': ms(T.textMarkDelay), '--tr-text-out': ms(T.textOut)
    };
    Object.entries(vars).forEach(([k, v]) => stage.style.setProperty(k, v));

    const TOTAL = T.imageInDelay + T.imageIn;                              // full image transition
    const CLEANUP = Math.max(T.imageOut, T.textOut) + 60;                    // drop the 'leaving' state
    const SETTLE = Math.max(TOTAL, T.textMarkDelay + T.textMarkIn) + 30;    // ignore clicks until done

    function show(to) {
        const from = index;
        index = to;
        turns += 1;
        stage.style.setProperty('--n', turns);
        [copies, students].forEach((set) => {
            const out = set[from], inn = set[to];
            out.classList.remove('is-active');
            out.classList.add('is-leaving');
            out.setAttribute('aria-hidden', 'true');
            inn.classList.remove('is-leaving');
            inn.classList.add('is-active');
            inn.removeAttribute('aria-hidden');
        });
        dots.forEach((d, k) => {
            d.classList.toggle('is-on', k === to);
            k === to ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current');
        });
        window.setTimeout(() => {
            [copies, students].forEach((set) => set[from].classList.remove('is-leaving'));
        }, CLEANUP);
        window.setTimeout(() => { busy = false; }, SETTLE);
    }

    function go(to) {
        to = (to + N) % N;
        if (busy || to === index) return;
        busy = true;
        show(to);
        schedule();
    }

    function schedule() {
        window.clearTimeout(timer);
        timer = window.setTimeout(function tick() {
            if (!inView || document.hidden) { timer = window.setTimeout(tick, 600); return; }
            go(index + 1);
        }, T.interval);
    }

    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => { inView = entries.some((e) => e.isIntersecting); }, { threshold: 0.25 }).observe(stage);
    }

    /* Preload all six portraits before the sequence starts */
    function start() {
        if (started) return;
        started = true;
        stage.classList.add('ready');
        schedule();
    }
    const loads = students.map((fig) => {
        const img = fig.querySelector('img');
        if (img.complete && img.naturalWidth) return Promise.resolve();
        return new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
            if (img.decode) img.decode().then(resolve, resolve);
        });
    });
    Promise.all(loads).then(start);
    window.setTimeout(start, 6000);   /* safety net on slow networks */
    /* ===== IMAGE TRANSITION JAVASCRIPT: END ===== */
})();

/* ------------------------------------------- Registration / login (unchanged) */
const modeButtons = document.querySelectorAll('[data-mode]');
const registerFields = document.querySelectorAll('.register-only');
const loginFields = document.querySelectorAll('.login-only');
const submitButton = document.querySelector('.submit-button');
const form = document.querySelector('#admission-form');
const message = document.querySelector('#form-message');
let currentMode = 'register';
let switching = false;

function setMode(mode) {
    currentMode = mode;
    const isRegister = mode === 'register';
    document.body.classList.toggle('login-mode', !isRegister);
    modeButtons.forEach((button) => {
        if (button.matches('.mode-switch [data-mode]')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    });
    registerFields.forEach((field) => {
        field.hidden = !isRegister;
        field.querySelectorAll('input, select').forEach((input) => { input.required = isRegister; });
        if (field.matches('input, select')) field.required = isRegister;
    });
    loginFields.forEach((field) => {
        field.hidden = isRegister;
        field.querySelectorAll('input').forEach((input) => { input.required = !isRegister; });
    });
    const otpShell = form.querySelector('.otp-shell');
    if (isRegister) form.querySelector('.phone-otp').append(otpShell);
    else form.querySelector('.field-row.login-only').after(otpShell);
    otpShell.querySelector('input').required = false;
    submitButton.querySelector('.submit-label').textContent = isRegister ? 'Create my account' : 'Login to my account';
    message.textContent = '';
}

function switchMode(mode) {
    if (mode === currentMode || switching) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMode(mode); return; }
    switching = true;
    const dir = mode === 'login' ? 1 : -1;
    const from = form.offsetHeight;
    form.style.setProperty('--dir', dir);
    form.style.height = from + 'px';
    form.classList.add('is-animating', 'is-leaving');
    window.setTimeout(() => {
        setMode(mode);
        form.style.height = 'auto';
        const to = form.offsetHeight;
        form.style.height = from + 'px';
        let i = 0;
        [...form.children].forEach((child) => { if (!child.hidden) child.style.setProperty('--i', i++); });
        void form.offsetHeight;
        form.classList.remove('is-leaving');
        form.classList.add('is-entering');
        form.style.height = to + 'px';
        window.setTimeout(() => {
            form.classList.remove('is-animating', 'is-entering');
            form.style.height = '';
            switching = false;
        }, 460);
    }, 190);
}

modeButtons.forEach((button) => button.addEventListener('click', () => switchMode(button.dataset.mode)));
document.querySelector('#refresh-captcha').addEventListener('click', () => {
    const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
    document.querySelector('#captcha-code').textContent = Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
});
document.querySelector('#send-otp').addEventListener('click', () => {
    message.textContent = 'OTP sending requires the admissions service.';
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    message.textContent = !document.body.classList.contains('login-mode')
        ? 'Your details are ready. Connect the admissions service to complete registration.'
        : 'Connect the admissions service to verify your login.';
});

function returnToApplication(mode, focusSelector) {
    setMode(mode);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('#apply').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    form.querySelector(focusSelector)?.focus({ preventScroll: true });
}
document.querySelectorAll('[data-apply-mode]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    const mode = link.dataset.applyMode;
    returnToApplication(mode, mode === 'login' ? '[name="email"]' : '[name="name"]');
}));

/* Animated dropdown menu for mouse and keyboard (unchanged). */
(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let open = null;
    function close() {
        if (!open) return;
        const { select, menu } = open;
        open = null;
        select.classList.remove('is-open');
        select.setAttribute('aria-expanded', 'false');
        select.removeAttribute('aria-activedescendant');
        menu.classList.remove('is-shown');
        menu.style.pointerEvents = 'none';
        menu.removeAttribute('id');
        window.setTimeout(() => menu.remove(), 190);
    }
    function place() {
        const { select, menu } = open;
        const box = (select.closest('.phone-prefix') || select).getBoundingClientRect();
        const below = window.innerHeight - box.bottom - 14;
        const above = box.top - 14;
        const up = below < Math.min(menu.scrollHeight, 220) && above > below;
        const width = Math.max(box.width, 110);
        menu.classList.toggle('is-above', up);
        menu.style.width = width + 'px';
        menu.style.left = Math.max(8, Math.min(box.left, document.documentElement.clientWidth - width - 8)) + 'px';
        menu.style.maxHeight = Math.max(80, Math.min(280, up ? above : below)) + 'px';
        menu.style.top = up ? 'auto' : box.bottom + 6 + 'px';
        menu.style.bottom = up ? window.innerHeight - box.top + 6 + 'px' : 'auto';
    }
    function activate(index) {
        const { select, menu } = open;
        open.index = Math.max(0, Math.min(index, menu.children.length - 1));
        [...menu.children].forEach((item, i) => item.classList.toggle('is-active', i === open.index));
        const item = menu.children[open.index];
        select.setAttribute('aria-activedescendant', item.id);
        item.scrollIntoView({ block: 'nearest' });
    }
    function choose(index) {
        const { select } = open;
        const changed = select.selectedIndex !== index;
        select.selectedIndex = index;
        close();
        if (!changed) return;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function show(select) {
        close();
        const menu = document.createElement('ul');
        menu.className = 'dd-menu';
        menu.id = 'dd-menu';
        menu.setAttribute('role', 'listbox');
        [...select.options].forEach((option, i) => {
            const item = document.createElement('li');
            item.id = 'dd-option-' + i;
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', String(i === select.selectedIndex));
            item.textContent = option.text;
            item.addEventListener('pointermove', () => { if (open && open.index !== i) activate(i); });
            item.addEventListener('click', () => { if (open) choose(i); });
            menu.append(item);
        });
        menu.addEventListener('mousedown', (event) => event.preventDefault());
        document.body.append(menu);
        open = { select, menu, index: 0 };
        select.classList.add('is-open');
        select.setAttribute('aria-expanded', 'true');
        select.setAttribute('aria-controls', 'dd-menu');
        place();
        activate(select.selectedIndex);
        void menu.offsetHeight;
        menu.classList.add('is-shown');
    }
    document.querySelectorAll('#admission-form select').forEach((select) => {
        const target = select.closest('.phone-prefix') || select;
        target.addEventListener('mousedown', (event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            select.focus();
            if (open && open.select === select) close(); else show(select);
        });
        target.addEventListener('click', (event) => event.preventDefault());
        select.addEventListener('blur', close);
        select.addEventListener('keydown', (event) => {
            const key = event.key;
            const isOpen = open && open.select === select;
            if (!isOpen) {
                if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(key)) { event.preventDefault(); show(select); }
                return;
            }
            if (key === 'Tab') { close(); return; }
            event.preventDefault();
            if (key === 'Escape') close();
            else if (key === 'Enter' || key === ' ') choose(open.index);
            else if (key === 'ArrowDown') activate(open.index + 1);
            else if (key === 'ArrowUp') activate(open.index - 1);
            else if (key === 'Home') activate(0);
            else if (key === 'End') activate(select.options.length - 1);
            else if (key.length === 1) {
                const all = [...select.options];
                const found = all.map((_, i) => (open.index + 1 + i) % all.length).find((i) => all[i].text.toLowerCase().startsWith(key.toLowerCase()));
                if (found !== undefined) activate(found);
            }
        });
    });
    window.addEventListener('resize', close);
    window.addEventListener('scroll', (event) => { if (open && event.target !== open.menu) place(); }, true);
})();

/* ---------- All Programmes (03): academic-area cards, search, typo-tolerant matching, level filters ----------
   Self-contained: every name lives inside this closure and every DOM hook is prefixed ap- / scoped to #programmes. */
(() => {
  'use strict';
  const root = document.getElementById('programmes');
  const dataEl = document.getElementById('programme-data');
  if (!root || !dataEl) return;

  /* ------------------------------------------------------------------ data */
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  // [key, full name, short label]. Full names are used only for search matching and the enquiry hand-off; the interface shows the short labels.
  const LEVELS = [['UG', 'Undergraduate', 'UG'], ['PG', 'Postgraduate', 'PG'], ['Diploma', 'Diploma', 'Diploma']];
  const LEVEL_NAME = { UG: 'Undergraduate', PG: 'Postgraduate', Diploma: 'Diploma' };
  const SHORT = { UG: 'UG', PG: 'PG', Diploma: 'Diploma' };
  const LEVEL_RANK = { UG: 0, PG: 1, Diploma: 2 };

  const catalogue = JSON.parse(dataEl.textContent).categories;
  const areas = catalogue.map((c) => ({ id: c.id, name: c.name, count: c.programs.length }));
  const programmes = [];
  catalogue.forEach((c) => c.programs.forEach((p) => programmes.push({ ...p, college: c.name, collegeId: c.id, ord: programmes.length })));

  const norm = (s) => String(s).toLowerCase().replace(/\./g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  // hay2 joins a lone letter to the word after it ("M Pharm" -> "mpharm", "B Ed" -> "bed") so abbreviations match however they are typed
  programmes.forEach((p) => { p.hay = norm(`${p.title} ${p.college} ${LEVEL_NAME[p.level] || p.level}`); p.hay2 = p.hay.replace(/\b([a-z]) (?=[a-z])/g, '$1'); });
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const pad = (n) => String(n).padStart(2, '0');
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ----------------------------------------------------------------- state */
  const state = { q: '', level: 'all', expanded: false };    // level: per-area selection ('all' | 'UG' | 'PG' | 'Diploma')
  const active = () => !!state.q.trim();

  const $ = (id) => document.getElementById(id);
  const el = {
    cols: $('ap-cols'), none: $('ap-none'), noneMsg: $('ap-none-msg'), noneClear: $('ap-none-clear'), status: $('programme-results'),
    search: $('programme-search'), clear: $('ap-clear'), seg: $('ap-seg'), more: $('ap-more'), moreWrap: $('ap-more-wrap'), live: $('ap-live')
  };

  /* ------------------------------------------------------------ filtering */
  /* ---- typo-tolerant search (Levenshtein) over the real catalogue; exact matches always win, fuzzy only fills in when nothing matches exactly ---- */
  const CAP = 6;                                                        // academic areas shown before "See More"
  programmes.forEach((p) => { p.toks = [...new Set(p.hay.split(' ').concat(p.hay2.split(' ')))]; });
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        cur[j] = v; if (v < low) low = v;
      }
      if (low > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  // a lone letter joins the word after it ("b tec" -> "btec"), mirroring how the catalogue text is normalised
  function qTerms(q) {
    const w = norm(q).split(' ').filter(Boolean), out = [];
    for (let i = 0; i < w.length; i++) { if (w[i].length === 1 && i + 1 < w.length) { out.push(w[i] + w[i + 1]); i++; } else out.push(w[i]); }
    return out;
  }
  function wordScore(p, w) {
    if (p.hay.includes(w) || p.hay2.includes(w)) return p.toks.some((t) => t.startsWith(w)) ? 1.05 : 1;
    if (w.length < 4) return 0;
    const allow = w.length <= 5 ? 1 : w.length <= 8 ? 2 : 3;
    let best = allow + 1;
    for (const t of p.toks) {
      if (t.length < 3 || t.length + allow < w.length) continue;
      const d = Math.min(lev(w, t, allow), t.length > w.length ? lev(w, t.slice(0, w.length), allow) : allow + 1);
      if (d < best) best = d;
    }
    return best <= allow ? 0.9 - 0.1 * best : 0;
  }
  const sc = { q: null, map: null, fuzzy: false };
  function search(q) {
    if (sc.q === q) return sc;
    const terms = qTerms(q), full = norm(q);
    sc.q = q; sc.map = null; sc.fuzzy = false;
    if (!terms.length) return sc;
    const map = new Map(); let exact = false;
    programmes.forEach((p) => {
      let sum = 0;
      for (const w of terms) { const v = wordScore(p, w); if (!v) { sum = 0; break; } sum += v; }
      if (!sum) return;
      let s = sum / terms.length;
      if (p.hay.includes(full) || p.hay2.includes(full)) s += 0.1;
      map.set(p.id, s); if (s >= 1) exact = true;
    });
    if (exact) map.forEach((v, id) => { if (v < 1) map.delete(id); });
    sc.map = map; sc.fuzzy = !exact && map.size > 0;
    return sc;
  }
  function select({ area = 'all', level = 'all', q = state.q } = {}) {
    const m = q.trim() ? search(q).map : null;
    return programmes.filter((p) => (area === 'all' || p.collegeId === area) && (level === 'all' || p.level === level) && (!m || m.has(p.id)));
  }
  const tally = (list) => ({ UG: list.filter((p) => p.level === 'UG').length, PG: list.filter((p) => p.level === 'PG').length, Diploma: list.filter((p) => p.level === 'Diploma').length, all: list.length });
  const byLevel = (a, b) => (LEVEL_RANK[a.level] - LEVEL_RANK[b.level]) || (a.ord - b.ord);
  const full = {};                                                     // untouched per-area totals (ignore the search)
  areas.forEach((a) => { full[a.id] = tally(select({ area: a.id, q: '' })); });

  /* --------------------------------------------------------------- cards */
  const cards = areas.map((a, i) => {
    const k = 'ap-' + i;
    const art = document.createElement('article');
    art.className = 'ap-card'; art.dataset.area = a.id; art.style.setProperty('--i', i);
    art.setAttribute('aria-labelledby', k + '-h');
    art.innerHTML =
      `<h3 class="ap-card-h"><span class="ap-cname" id="${k}-h">${esc(a.name)}</span><span class="ap-ccount"></span></h3>
       <div class="ap-rowswrap"><ul class="ap-rows" tabindex="0" aria-label="${esc(a.name)} programmes"></ul></div>`;
    return { a, i, el: art, count: art.querySelector('.ap-ccount'), rows: art.querySelector('.ap-rows'), matches: 0 };
  });
  const cardById = new Map(cards.map((c) => [c.a.id, c]));

  function rowHTML(p) {
    return `<li class="ap-row" data-id="${esc(p.id)}"><div class="ap-rmain"><span class="ap-name"><b class="ap-lvt lv-${esc(p.level)}">${esc(SHORT[p.level])}:</b> ${esc(p.title)}</span></div></li>`;
  }

  function paintCard(c) {
    const id = c.a.id, total = full[id].all;
    const m = active() ? search(state.q).map : null;
    const list = select({ area: id, level: state.level }).sort(m ? (a, b) => (m.get(b.id) - m.get(a.id)) || byLevel(a, b) : byLevel);
    c.matches = list.length; c.best = m && list.length ? m.get(list[0].id) : 0;
    const filtered = active() || state.level !== 'all';
    c.count.innerHTML = filtered ? `<b>${list.length}</b> of ${plural(total, 'programme')}` : `<b>${total}</b> ${total === 1 ? 'programme' : 'programmes'}`;
    if (list.length) c.rows.innerHTML = list.map(rowHTML).join('');
    else c.rows.innerHTML = `<li class="ap-rowmsg">No ${state.level === 'all' ? '' : esc(SHORT[state.level]) + ' '}programmes ${active() ? `match “${esc(state.q.trim())}”` : 'in this area'}.</li>`;
    c.rows.scrollTop = 0;
  }

  /* ----------------------------------------------- columns / responsive layout */
  let sig = '';
  const colCount = () => { const w = root.clientWidth; return w >= 820 ? 3 : w >= 560 ? 2 : 1; };
  let cur = cards;
  function layout(list) {
    if (Array.isArray(list)) cur = list;
    const n = colCount(), vis = cur;
    const s = n + ':' + vis.map((c) => c.i).join();
    if (s === sig) return;
    sig = s;
    el.cols.style.setProperty('--cols', n);
    el.cols.replaceChildren(...vis.map((c) => c.el));
  }
  el.cols.addEventListener('animationend', (e) => { if (e.target.classList && e.target.classList.contains('ap-card')) e.target.classList.add('is-set'); });

  /* ---------------------------------------------------------- paint all */
  function paintAll() {
    cards.forEach((c) => { paintCard(c); c.hidden = active() && c.matches === 0; });
    const ordered = active() ? cards.slice().sort((a, b) => (b.best - a.best) || (a.i - b.i)) : cards;   // closest matches first while searching
    const shown = ordered.filter((c) => !c.hidden);
    const total = shown.reduce((t, c) => t + c.matches, 0);
    const capped = !active() && !state.expanded && shown.length > CAP;                                    // searching always shows every match
    const vis = capped ? shown.slice(0, CAP) : shown;
    layout(vis);
    let k = 0; vis.forEach((c) => { if (!c.el.classList.contains('is-set')) c.el.style.setProperty('--i', k++); });   // newly revealed cards stagger in
    el.moreWrap.hidden = active() || shown.length <= CAP;
    el.more.setAttribute('aria-expanded', String(state.expanded));
    el.more.firstElementChild.textContent = state.expanded ? 'See Less' : 'See More';
    const none = active() && shown.length === 0;
    el.cols.hidden = none; el.none.hidden = !none;
    if (none) el.noneMsg.innerHTML = `Nothing matches <b>“${esc(state.q.trim())}”</b>. Try another subject or degree.`;
    const lvlTxt = state.level !== 'all' ? ` · ${LEVEL_NAME[state.level]}` : '';
    el.status.innerHTML = (!active() && state.level === 'all')
      ? `${plural(areas.length, 'academic area')} · ${plural(programmes.length, 'programme')}`
      : (none ? 'No matches' : `<b>${plural(total, 'programme')}</b>${active() ? ` for “${esc(state.q.trim())}”${search(state.q).fuzzy ? ' (closest matches)' : ''}` : ''}${lvlTxt} · ${plural(cards.filter((c) => c.matches > 0).length, 'academic area')}`);
    el.search.parentElement.classList.toggle('has-q', !!el.search.value);
  }
  function changeQuery(v) { state.q = v; paintAll(); }

  /* -------------------------------------------------------- interactions */
  let fadeT = 0;
  root.addEventListener('click', (e) => {
    const sb = e.target.closest('#ap-seg [data-lv]');
    if (!sb) return;
    state.level = sb.dataset.lv;
    el.seg.querySelectorAll('[data-lv]').forEach((b) => b.setAttribute('aria-pressed', String(b === sb)));
    clearTimeout(fadeT);
    if (RM.matches) { paintAll(); return; }
    cards.forEach((c) => c.el.classList.add('is-fade'));            // fade whole cards out, swap content, fade back in
    fadeT = setTimeout(() => { paintAll(); cards.forEach((c) => c.el.classList.remove('is-fade')); }, 180);
  });

  el.more.addEventListener('click', () => {
    state.expanded = !state.expanded;
    paintAll();
    if (!state.expanded) { const r = el.more.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) el.more.scrollIntoView({ block: 'center', behavior: RM.matches ? 'auto' : 'smooth' }); }
  });

  let typing = 0;
  function setQuery(v, { focus = false } = {}) {
    clearTimeout(typing);
    el.search.value = v;
    changeQuery(v);
    if (focus) el.search.focus();
  }
  el.search.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => changeQuery(el.search.value), 90);
    el.search.parentElement.classList.toggle('has-q', !!el.search.value);
  });
  el.search.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.search.value) { e.preventDefault(); setQuery(''); } });
  el.clear.addEventListener('click', () => setQuery('', { focus: true }));
  el.noneClear.addEventListener('click', () => setQuery('', { focus: true }));

  /* "/" jumps to search while this section is on screen */
  let inView = false;
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || !inView) return;
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    e.preventDefault(); el.search.focus();
  });

  /* ------------------------------------------------- entrance + live state */
  el.search.placeholder = `Search ${programmes.length} programmes by subject or degree`;
  root.classList.add('ap-js');
  let entered = false;
  const onEnter = () => { if (entered) return; entered = true; root.classList.add('is-in'); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      inView = e.isIntersecting; root.classList.toggle('is-live', e.isIntersecting);
      if (e.isIntersecting) onEnter();
    }), { threshold: 0.08 }).observe(root);
  } else { inView = true; root.classList.add('is-live'); onEnter(); }

  let rz = 0;
  const relayout = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => layout()); };
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(root); else addEventListener('resize', relayout);

  paintAll();
})();

/* ---------- Awards & Recognition: certificate showcase ---------- */
(() => {
  /* 26 certificates: [supplied title (exact), award name, description]; images are assets/awards/<number>.webp (1:1) */
  const AWARDS = [
    ["NIRF Rank 2025 – Engineering (Band 201–300)", "NIRF Rank 2025", "Ranked in the NIRF 2025 Engineering category, placing within the 201–300 band among engineering institutions in India."],
    ["NATIONAL – Education Award", "National Education Award", "A national-level award recognising the institution’s contribution to education."],
    ["EXCELLENCE – Award for Outstanding Management", "Outstanding Management Award", "An excellence award recognising outstanding management at the institution."],
    ["AASOCHAM – GEM Certification", "AASOCHAM GEM Certification", "A GEM certification issued under the AASOCHAM banner, recognising the institution’s credentials."],
    ["RATED A+ – Quality Management Education", "A+ Rating", "Rated A+ for the quality of its management education."],
    ["CSI – Accreditation", "CSI Accreditation", "Accreditation granted by CSI, recognising the institution’s programmes against the body’s standards."],
    ["A++ RATING – for Top B-Schools", "A++ Rating", "An A++ rating that places the institution among the top B-schools."],
    ["RATED A++ – All India B-School Survey", "All India B-School Survey", "Rated A++ in the All India B-School Survey, which evaluates business schools across the country."],
    ["ASSOCHAM – GEM Certification", "ASSOCHAM GEM Certification", "A GEM certification issued by ASSOCHAM, recognising the institution’s credentials."],
    ["OBE – Excellence Award", "OBE Excellence Award", "An excellence award recognising the institution’s practice of outcome-based education (OBE)."],
    ["GOLD BAND – For Sustainability", "Gold Band for Sustainability", "A Gold Band distinction recognising the institution’s commitment to sustainability."],
    ["EXCELLENCE – in Qualified Faculty & Courses Offered", "Excellence in Faculty & Courses", "Recognises excellence in the qualifications of the faculty and in the courses the institution offers."],
    ["ENTREPRENEURIAL – Success Recognition", "Entrepreneurial Success", "A recognition for entrepreneurial success associated with the institution."],
    ["ICI – Member", "ICI Membership", "Confirms the institution’s membership of ICI."],
    ["AITMC – Recognition for Best Management", "Best Management Recognition", "A recognition from AITMC for best management practices."],
    ["NABL – Accreditation", "NABL Accreditation", "Accreditation from NABL, the national accreditation body for testing and calibration laboratories."],
    ["GOVT OF INDIA – Recognition for Innovation", "Recognition for Innovation", "A recognition from the Government of India for innovation."],
    ["NAAC A – Accreditation", "NAAC A Accreditation", "Accredited with an A grade by the National Assessment and Accreditation Council (NAAC)."],
    ["SIRO – Recognition", "SIRO Recognition", "A recognition awarded by SIRO, acknowledging the institution’s research and innovation work."],
    ["NBA – Accreditation", "NBA Accreditation", "Accreditation from the National Board of Accreditation (NBA), which assesses the quality of technical programmes."],
    ["DIAMOND BAND – in OBE Rankings 2024", "Diamond Band, OBE Rankings 2024", "Placed in the Diamond Band of the 2024 OBE Rankings for outcome-based education."],
    ["QUALITY – Control Certification", "Quality Control Certification", "A certification confirming that the institution meets quality control standards."],
    ["BEST INSTITUTION – of the Year 2013", "Best Institution of the Year 2013", "Named Best Institution of the Year in 2013."],
    ["RATED A++ – All India B-School Survey", "All India B-School Survey", "Rated A++ in the All India B-School Survey, which evaluates business schools across the country."],
    ["A+ RATING – For Quality Management Education", "A+ Rating", "An A+ rating for the quality of its management education."],
    ["UGC – Approval", "UGC Approval", "Confirms the institution’s approval by the University Grants Commission (UGC)."]
  ].map(([t, n, d], i) => ({ t, n, d, s: `assets/awards/${i + 1}.webp` }));

  const $ = (id) => document.getElementById(id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const N = AWARDS.length;
  const pad = (n) => String(n).padStart(2, '0');
  const stage = $('aw-stage'), lb = $('aw-lb'), lbImg = $('aw-lb-img'), frame = $('aw-frame'), section = $('awards');
  const certEl = $('aw-cert'), nameEl = $('aw-name'), subEl = $('aw-sub'), descEl = $('aw-desc');
  const textEls = [nameEl, subEl, descEl];

  let shown = 0;      /* index currently on screen */
  let target = 0;     /* index the user last asked for */
  let dir = 1;        /* direction of the last navigation click */
  let busy = false, closing = false;

  $('aw-all').textContent = '/ ' + pad(N);

  /* Subtitle: the supplied title with the award name removed when it leads (e.g. "Engineering (Band 201–300)"),
     otherwise the supplied title's descriptor after the dash. */
  function subtitle(a) {
    const sep = ' – ';
    if (a.t.startsWith(a.n)) return a.t.slice(a.n.length).replace(/^\s*[–-]\s*/, '');
    const k = a.t.indexOf(sep);
    return k > -1 ? a.t.slice(0, k) + sep + a.t.slice(k + sep.length) : a.t;
  }

  /* Image preloading: each certificate is fetched and decoded once, before it is ever shown */
  const cache = new Map();
  function ready(i) {
    if (!cache.has(i)) {
      const im = new Image();
      im.src = AWARDS[i].s;
      cache.set(i, im.decode ? im.decode().catch(() => {}) : new Promise((r) => { im.onload = im.onerror = r; }));
    }
    return cache.get(i);
  }

  /* Write one award's content into the page (no animation here) */
  function paint(i) {
    const a = AWARDS[i];
    shown = i;

    const img = $('aw-img');
    img.src = a.s; img.alt = a.t;
    descEl.textContent = a.d;

    /* Title: first word softer, remainder bold (matches the reference) */
    nameEl.textContent = '';
    const parts = a.n.split(' ');
    if (parts.length > 1) {
      const lead = document.createElement('span');
      lead.className = 'aw-lead';
      lead.textContent = parts.shift() + ' ';
      nameEl.append(lead, parts.join(' '));
    } else {
      nameEl.textContent = a.n;
    }
    subEl.textContent = subtitle(a);

    $('aw-cur').textContent = pad(i + 1);
    $('aw-bar').style.setProperty('--p', (i + 1) / N);
    if (lb.open) paintLb(i, true);
  }

  /* Viewer image */
  function paintLb(i, animate) {
    const a = AWARDS[i];
    lbImg.src = a.s;
    lbImg.alt = a.t;
    lbImg.classList.remove('aw-swap');
    if (animate && !RM.matches) {
      lbImg.style.setProperty('--dir', dir);
      void lbImg.offsetWidth;
      lbImg.classList.add('aw-swap');
    }
  }

  /* Coordinated transition (Web Animations API):
     OUT  – certificate and text ease away opposite to the travel direction (~140 ms)
     swap – content is replaced only once the next image is decoded, inside a single frame
     IN   – certificate slides/fades/scales in, then title, subtitle and description follow in a short stagger (~430–520 ms) */
  const EASE_OUT = 'cubic-bezier(.4, 0, 1, 1)';
  const EASE_IN = 'cubic-bezier(.16, 1, .3, 1)';
  const settle = (list) => Promise.all(list.map((a) => a.finished.catch(() => {})));

  async function show(i, d) {
    await ready(i);
    if (RM.matches || lb.open || document.hidden || !certEl.animate) { paint(i); return; }

    const slide = 26;
    const outs = [
      certEl.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * slide}px) scale(.985)` }],
        { duration: 140, easing: EASE_OUT, fill: 'forwards' }),
      ...textEls.map((el, k) => el.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * 12}px)` }],
        { duration: 110, delay: k * 15, easing: EASE_OUT, fill: 'forwards' }))
    ];
    await settle(outs);

    /* swap + start "in" in the same task: no frame is painted in between, so there is no flash */
    paint(i);
    outs.forEach((a) => a.cancel());
    stage.classList.remove('aw-swap'); void stage.offsetWidth; stage.classList.add('aw-swap');

    const ins = [
      certEl.animate(
        [{ opacity: 0, transform: `translateX(${d * slide}px) scale(.97)` }, { opacity: 1, transform: 'none' }],
        { duration: 430, easing: EASE_IN, fill: 'backwards' }),
      ...textEls.map((el, k) => el.animate(
        [{ opacity: 0, transform: `translateX(${d * 16}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: 30 + k * 40, easing: EASE_IN, fill: 'backwards' }))
    ];
    await settle(ins);
  }

  /* Navigation queue: rapid clicks only move the target; transitions never overlap */
  async function run() {
    if (busy) return;
    busy = true;
    try {
      while (shown !== target) await show(target, dir);
    } finally {
      busy = false;
    }
    ready((shown + 1) % N); ready((shown - 1 + N) % N);
  }

  function step(d) {
    dir = d > 0 ? 1 : -1;
    target = (target + d + N) % N;
    run();
  }

  $('aw-prev').addEventListener('click', () => step(-1));
  $('aw-next').addEventListener('click', () => step(1));

  /* Viewer open / close */
  let opener;
  function openLb(from) {
    if (lb.open) return;
    opener = from || frame;
    closing = false;
    lb.classList.remove('aw-closing');
    paintLb(shown, false);
    lb.showModal();
    document.body.classList.add('media-open');
    ready((shown + 1) % N); ready((shown - 1 + N) % N);
  }

  function closeLb() {
    if (!lb.open || closing) return;
    if (RM.matches) { lb.close(); return; }
    closing = true;
    lb.classList.add('aw-closing');
    setTimeout(() => { lb.classList.remove('aw-closing'); closing = false; if (lb.open) lb.close(); }, 240);
  }

  frame.addEventListener('click', () => openLb(frame));
  $('aw-lb-x').addEventListener('click', closeLb);
  lb.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));

  /* Explore Awards: bring the featured certificate into focus (scroll + highlight), then open the viewer */
  $('aw-explore').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    frame.classList.remove('aw-pulse'); void frame.offsetWidth;
    if (!RM.matches) frame.classList.add('aw-pulse');
    const r = frame.getBoundingClientRect();
    const visible = r.top >= 0 && r.bottom <= innerHeight;
    if (!visible) frame.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => openLb(btn), RM.matches ? 0 : (visible ? 280 : 560));
  });

  /* Click anywhere on the backdrop (not the certificate or a button) closes */
  lb.addEventListener('click', (e) => { if (!e.target.closest('button, img')) closeLb(); });

  /* Escape: animate out instead of an instant close */
  lb.addEventListener('cancel', (e) => { e.preventDefault(); closeLb(); });

  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  lb.addEventListener('close', () => {
    document.body.classList.remove('media-open');
    opener?.focus({ preventScroll: true });
  });

  /* Swipe left / right on touch screens */
  let tx = 0, ty = 0;
  lb.addEventListener('touchstart', (e) => { tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* Keyboard browsing when focus is inside the section */
  section.addEventListener('keydown', (e) => {
    if (lb.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  /* Subtle tilt + glare on the featured certificate (fine pointers only) */
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  let raf = 0;
  frame.addEventListener('pointermove', (e) => {
    if (!fine.matches || RM.matches || e.pointerType !== 'mouse') return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      frame.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      frame.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg');
      frame.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      frame.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      frame.style.setProperty('--go', '1');
    });
  });
  frame.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    ['--rx', '--ry', '--go'].forEach((p) => frame.style.removeProperty(p));
  });

  paint(0);
  ready(1); ready(N - 1);
    
})();

const storiesSection = document.querySelector('#testimonials');
if (storiesSection) {
  const stories = [
  {
    name: 'Aarav Sharma',
    url: 'https://www.youtube.com/watch?v=2YsMcRR8szk',
    img: 'assets/testimonials/vid-banner-1.webp'
  },
  {
    name: 'Ananya Verma',
    url: 'https://www.youtube.com/watch?v=att24uD3XQE',
    img: 'assets/testimonials/vid-banner-2.webp'
  },
  {
    name: 'Rohan Mehta',
    url: 'https://www.youtube.com/watch?v=NL8D4wwUXaA',
    img: 'assets/testimonials/vid-banner-3.webp'
  },
  {
    name: 'Priya Singh',
    url: 'https://www.youtube.com/watch?v=tmzjg4HDQAI',
    img: 'assets/testimonials/vid-banner-4.webp'
  },
  {
    name: 'Arjun Malhotra',
    url: 'https://www.youtube.com/watch?v=b4ZBeRQvVgM',
    img: 'assets/testimonials/vid-banner-5.webp'
  }
];
  const storyCount = stories.length;
  let activeStory = 0;
  const storyMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storyReduce = () => storyMotionQuery.matches;
  const byId = (id) => document.getElementById(id);
  const pad2 = (value) => String(value).padStart(2, '0');
  const wrapIndex = (value) => ((value % storyCount) + storyCount) % storyCount;

  /* Source detection: a testimonial "url" is either a YouTube link (played by the official
     YouTube IFrame Player API) or a locally hosted video file such as assets/videos/name.mp4
     (played by the custom HTML5 player below). The two systems never share code paths. */
  const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
  const LOCAL_VIDEO_FILE = /\.(mp4|m4v|webm|ogv|ogg|mov)$/i;

  function youTubeId(url) {
    try {
      const parsed = new URL(url, window.location.href);
      const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '');
      let id = '';
      if (host === 'youtu.be') {
        id = parsed.pathname.split('/')[1] || '';
      } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts[0] === 'watch') id = parsed.searchParams.get('v') || '';
        else if (['embed', 'shorts', 'live', 'v'].includes(parts[0])) id = parts[1] || '';
      }
      return YOUTUBE_ID.test(id) ? id : '';
    } catch (error) {
      return '';
    }
  }

  function detectSource(url) {
    const id = youTubeId(url);
    if (id) return { type: 'youtube', id };
    try {
      const parsed = new URL(url, window.location.href);
      if (LOCAL_VIDEO_FILE.test(parsed.pathname)) return { type: 'local', src: parsed.href };
    } catch (error) { /* fall through */ }
    return null;
  }
  stories.forEach((story) => { story.source = detectSource(story.url); });

  const nameEl = byId('ts-name');
  const kickerEl = byId('ts-kicker');
  const subEl = byId('ts-sub');
  const stripEl = byId('ts-strip');
  const switcherEl = byId('ts-sw');
  const lensEl = byId('ts-sel');
  const stageEl = byId('ts-stage');
  const posterEl = byId('ts-poster');
  const layersEl = byId('ts-layers');
  const playButton = byId('ts-play');
  const modalEl = byId('ts-modal');
  const modalClose = byId('ts-modal-close');
  const modalVideo = byId('ts-modal-video');
  const tiles = [];

  stories.forEach((story, index) => {
    const item = document.createElement('li');
    item.style.setProperty('--ts-i', index);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ts-tile';
    button.setAttribute('aria-label', `Story ${index + 1}: ${story.name}`);
    const thumb = document.createElement('span');
    thumb.className = 'ts-thumb';
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.loading = 'lazy';
    image.src = story.img;
    thumb.appendChild(image);
    const label = document.createElement('span');
    label.className = 'ts-lab';
    const number = document.createElement('b');
    number.textContent = pad2(index + 1);
    const firstName = document.createElement('span');
    firstName.textContent = story.name.split(' ')[0];
    label.append(number, firstName);
    button.append(thumb, label);
    button.addEventListener('click', () => selectStory(index));
    item.appendChild(button);
    stripEl.appendChild(item);
    tiles.push({ item, button, thumb });
  });

  /* coordinated info swap: old text eases out, new text slides in together */
  let infoTimer = 0;
  function swapInfo(story, index, first) {
    const apply = () => {
      nameEl.textContent = story.name;
      kickerEl.textContent = `Story ${index + 1} of ${storyCount}`;
    };
    window.clearTimeout(infoTimer);
    const els = [nameEl, kickerEl, subEl];
    if (first || storyReduce()) { apply(); return; }
    els.forEach((el) => { el.classList.remove('ts-in'); el.classList.add('ts-out'); });
    infoTimer = window.setTimeout(() => {
      apply();
      els.forEach((el) => { el.classList.remove('ts-out'); void el.offsetWidth; el.classList.add('ts-in'); });
    }, 260);
  }

  /* Position of an element inside the switcher from layout offsets, so running
     entrance animations (which use transforms) never skew the gold lens. */
  function offsetWithin(container, element) {
    let left = 0;
    let top = 0;
    let node = element;
    while (node && node !== container) {
      left += node.offsetLeft;
      top += node.offsetTop;
      node = node.offsetParent;
    }
    return node === container ? { left, top } : null;
  }

  /* gold lens */
  function placeLens() {
    const thumb = tiles[activeStory].thumb;
    lensEl.style.width = `${thumb.offsetWidth}px`;
    lensEl.style.height = `${thumb.offsetHeight}px`;
    let position = offsetWithin(switcherEl, thumb);
    if (!position) {
      const switcherRect = switcherEl.getBoundingClientRect();
      const thumbRect = thumb.getBoundingClientRect();
      position = { left: thumbRect.left - switcherRect.left + switcherEl.scrollLeft, top: thumbRect.top - switcherRect.top + switcherEl.scrollTop };
    }
    lensEl.style.transform = `translate(${position.left}px, ${position.top}px)`;
  }

  function revealActiveTile(smooth) {
    if (switcherEl.scrollWidth > switcherEl.clientWidth + 1) {
      const thumb = tiles[activeStory].thumb;
      const position = offsetWithin(switcherEl, thumb);
      const thumbLeft = position ? position.left : thumb.offsetLeft;
      switcherEl.scrollTo({ left: thumbLeft - (switcherEl.clientWidth - thumb.offsetWidth) / 2, behavior: smooth && !storyReduce() ? 'smooth' : 'auto' });
    }
  }

  function setPoster(index, direction, first) {
    const story = stories[index];
    const image = new Image();
    image.alt = `${story.name} video thumbnail`;
    image.draggable = false;
    image.src = story.img;
    layersEl.classList.toggle('ts-rev', direction < 0);
    /* settle any in-flight transition so nothing overlaps or flickers */
    while (layersEl.children.length > 1) layersEl.removeChild(layersEl.firstChild);
    const previous = layersEl.lastElementChild;
    layersEl.appendChild(image);
    playButton.setAttribute('aria-label', `Play video: ${story.name}`);
    if (first || storyReduce()) {
      while (image.previousSibling) layersEl.removeChild(image.previousSibling);
      return;
    }
    if (previous) previous.classList.add('ts-out');
    image.classList.add('ts-in');
    let done = false;
    const clean = () => {
      if (done) return;
      done = true;
      while (image.previousSibling) layersEl.removeChild(image.previousSibling);
      image.classList.remove('ts-in');
    };
    image.addEventListener('animationend', clean);
    window.setTimeout(clean, 1150);
  }

  function resetVideo() {
    stageEl.innerHTML = '';
    posterEl.classList.remove('ts-hidden');
  }

  function selectStory(index, direction, first) {
    index = wrapIndex(index);
    if (index === activeStory && !first) return;
    direction = direction || (index > activeStory ? 1 : -1);
    activeStory = index;
    const story = stories[index];
    swapInfo(story, index, first);
    tiles.forEach((tile, tileIndex) => {
      tile.item.classList.toggle('ts-on', tileIndex === index);
      if (tileIndex === index) tile.button.setAttribute('aria-current', 'true');
      else tile.button.removeAttribute('aria-current');
    });
    placeLens();
    revealActiveTile(!first);
    resetVideo();
    setPoster(index, direction, first);
  }

  window.addEventListener('resize', () => {
    placeLens();
    revealActiveTile(false);
  });
  window.addEventListener('load', placeLens);
  if ('ResizeObserver' in window) new ResizeObserver(placeLens).observe(switcherEl);

  /* ---------- video popup ---------- */
  let modalOpener = null;
  let modalOpen = false;
  let playSession = 0;          /* invalidates async work (API load) from an earlier open */
  let ytPlayer = null;          /* active YT.Player, if any */
  let localCleanup = null;      /* teardown for the active custom player, if any */
  const isModalOpen = () => modalOpen;

  /* ----- A. YouTube: official IFrame Player API ----- */
  let ytApiPromise = null;
  const IS_HTTP = /^https?:$/.test(window.location.protocol);

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise((resolve, reject) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousReady === 'function') previousReady();
        resolve(window.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => { ytApiPromise = null; reject(new Error('YouTube IFrame API failed to load')); };
      document.head.appendChild(script);
    });
    return ytApiPromise;
  }

  function startYouTube(videoId, session) {
    loadYouTubeApi().then((YT) => {
      /* the popup may have been closed (or reopened for another student) while the API loaded */
      if (session !== playSession || !modalOpen) return;
      const mount = document.createElement('div');
      modalVideo.appendChild(mount);
      ytPlayer = new YT.Player(mount, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          controls: 1,
          fs: 1,
          ...(IS_HTTP ? { origin: window.location.origin } : {})
        },
        events: {
          onReady: (event) => {
            if (session === playSession && modalOpen) event.target.playVideo();
          },
          /* 2 / 5 invalid or unplayable, 100 not found, 101 / 150 embedding disabled, 153 missing referrer */
          onError: (event) => {
            /* The popup stays open: YouTube's own player reports the problem inside the frame. */
            if (session !== playSession) return;
            console.warn(`YouTube video ${videoId} cannot be played in the embedded player (error ${event.data}).` +
              (IS_HTTP ? '' : ' This page was opened from file://; serve it over http(s) for YouTube embeds to work.'));
          }
        }
      });
    }).catch((error) => {
      /* The API script is blocked or offline: use YouTube's official embed URL directly. */
      if (session !== playSession || !modalOpen) return;
      console.warn(`${error.message}; using the plain YouTube embed instead.`);
      const frame = document.createElement('iframe');
      const query = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1', modestbranding: '1' });
      if (IS_HTTP) query.set('origin', window.location.origin);
      frame.src = `https://www.youtube.com/embed/${videoId}?${query}`;
      frame.title = 'Student video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      modalVideo.appendChild(frame);
    });
  }

  function destroyYouTube() {
    if (!ytPlayer) return;
    const player = ytPlayer;
    ytPlayer = null;
    try { if (typeof player.stopVideo === 'function') player.stopVideo(); } catch (error) { /* player not ready */ }
    try { if (typeof player.destroy === 'function') player.destroy(); } catch (error) { /* already removed */ }
  }

  /* ----- B. Local files: custom HTML5 player ----- */
  const LP_SPEEDS = [1, 1.25, 1.5, 2];
  const LP_ICONS = {
    play: '<svg class="ts-lp-ico-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>' +
      '<svg class="ts-lp-ico-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/></svg>',
    back: '<svg class="ts-lp-stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5v4.6h4.6"/><text x="12" y="15" text-anchor="middle">10</text></svg>',
    forward: '<svg class="ts-lp-stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5v4.6h-4.6"/><text x="12" y="15" text-anchor="middle">10</text></svg>',
    fullscreen: '<svg class="ts-lp-stroke ts-lp-ico-enter" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' +
      '<svg class="ts-lp-stroke ts-lp-ico-exit" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'
  };

  const formatClock = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = String(total % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  };

  function makeButton(className, label, html) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    button.innerHTML = html;
    return button;
  }

  function startLocal(src) {
    const wrap = document.createElement('div');
    wrap.className = 'ts-lp';

    const video = document.createElement('video');
    video.className = 'ts-lp-video';
    video.preload = 'metadata';
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.src = src;

    const bar = document.createElement('div');
    bar.className = 'ts-lp-bar';

    const seek = document.createElement('input');
    seek.type = 'range';
    seek.className = 'ts-lp-seek';
    seek.min = '0';
    seek.max = '1000';
    seek.step = '1';
    seek.value = '0';
    seek.setAttribute('aria-label', 'Seek');

    const row = document.createElement('div');
    row.className = 'ts-lp-row';
    const playBtn = makeButton('ts-lp-btn ts-lp-play', 'Play', LP_ICONS.play);
    const backBtn = makeButton('ts-lp-btn', 'Back 10 seconds', LP_ICONS.back);
    const fwdBtn = makeButton('ts-lp-btn', 'Forward 10 seconds', LP_ICONS.forward);
    const time = document.createElement('span');
    time.className = 'ts-lp-time';
    time.textContent = '0:00 / 0:00';
    const spacer = document.createElement('span');
    spacer.className = 'ts-lp-spacer';

    const speedWrap = document.createElement('div');
    speedWrap.className = 'ts-lp-speed';
    const speedBtn = makeButton('ts-lp-btn ts-lp-speed-btn', 'Playback speed', '1x');
    speedBtn.setAttribute('aria-haspopup', 'menu');
    speedBtn.setAttribute('aria-expanded', 'false');
    const menu = document.createElement('div');
    menu.className = 'ts-lp-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    const options = LP_SPEEDS.map((rate) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'ts-lp-opt';
      option.setAttribute('role', 'menuitemradio');
      option.setAttribute('aria-checked', rate === 1 ? 'true' : 'false');
      option.textContent = `${rate}x`;
      option.addEventListener('click', () => {
        video.playbackRate = rate;
        closeMenu();
        speedBtn.focus({ preventScroll: true });
      });
      menu.appendChild(option);
      return { rate, option };
    });
    speedWrap.append(speedBtn, menu);

    const fsBtn = makeButton('ts-lp-btn ts-lp-fs', 'Fullscreen', LP_ICONS.fullscreen);
    const canFullscreen = !!(wrap.requestFullscreen || wrap.webkitRequestFullscreen || video.webkitEnterFullscreen);

    row.append(playBtn, backBtn, fwdBtn, time, seek, speedWrap);
    if (canFullscreen) row.append(fsBtn);
    bar.append(row);
    wrap.append(video, bar);
    modalVideo.appendChild(wrap);

    /* --- behaviour --- */
    let scrubbing = false;
    let idleTimer = 0;

    function closeMenu() {
      menu.hidden = true;
      speedBtn.setAttribute('aria-expanded', 'false');
    }

    function paintProgress() {
      const duration = video.duration;
      const hasDuration = Number.isFinite(duration) && duration > 0;
      const fill = hasDuration ? (video.currentTime / duration) * 100 : 0;
      let buffered = 0;
      if (hasDuration && video.buffered.length) {
        for (let i = 0; i < video.buffered.length; i += 1) {
          if (video.buffered.start(i) <= video.currentTime + 0.5) buffered = Math.max(buffered, video.buffered.end(i));
        }
      }
      if (!scrubbing) seek.value = String(Math.round(fill * 10));
      seek.style.setProperty('--ts-lp-fill', `${(Number(seek.value) / 10).toFixed(2)}%`);
      seek.style.setProperty('--ts-lp-buf', `${hasDuration ? Math.max(fill, (buffered / duration) * 100).toFixed(2) : 0}%`);
      time.textContent = `${formatClock(video.currentTime)} / ${formatClock(hasDuration ? duration : 0)}`;
    }

    function setPlayingState() {
      const playing = !video.paused && !video.ended;
      wrap.classList.toggle('ts-lp-playing', playing);
      playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      wake();
    }

    function toggle() {
      if (video.paused || video.ended) {
        const attempt = video.play();
        if (attempt && attempt.catch) attempt.catch(() => { /* interrupted or blocked: stays paused */ });
      } else {
        video.pause();
      }
    }

    function skip(delta) {
      const duration = Number.isFinite(video.duration) ? video.duration : Infinity;
      video.currentTime = Math.min(Math.max(0, video.currentTime + delta), duration);
      paintProgress();
    }

    function wake() {
      wrap.classList.remove('ts-lp-idle');
      window.clearTimeout(idleTimer);
      if (!video.paused && menu.hidden && !wrap.querySelector(':focus-visible')) {
        idleTimer = window.setTimeout(() => wrap.classList.add('ts-lp-idle'), 2800);
      }
    }

    const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    function toggleFullscreen() {
      if (fsElement()) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else if (wrap.requestFullscreen) {
        wrap.requestFullscreen().catch(() => { /* denied */ });
      } else if (wrap.webkitRequestFullscreen) {
        wrap.webkitRequestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    }
    const onFullscreenChange = () => wrap.classList.toggle('ts-lp-full', fsElement() === wrap);

    playBtn.addEventListener('click', toggle);
    video.addEventListener('click', toggle);
    backBtn.addEventListener('click', () => skip(-10));
    fwdBtn.addEventListener('click', () => skip(10));
    fsBtn.addEventListener('click', toggleFullscreen);
    video.addEventListener('dblclick', () => { if (canFullscreen) toggleFullscreen(); });
    speedBtn.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      speedBtn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    wrap.addEventListener('click', (event) => {
      if (!event.target.closest('.ts-lp-speed')) closeMenu();
    });

    seek.addEventListener('pointerdown', () => { scrubbing = true; });
    seek.addEventListener('input', () => {
      if (Number.isFinite(video.duration)) video.currentTime = (Number(seek.value) / 1000) * video.duration;
      paintProgress();
    });
    const endScrub = () => { scrubbing = false; paintProgress(); };
    seek.addEventListener('change', endScrub);
    seek.addEventListener('pointerup', endScrub);
    seek.addEventListener('pointercancel', endScrub);

    video.addEventListener('timeupdate', paintProgress);
    video.addEventListener('progress', paintProgress);
    video.addEventListener('loadedmetadata', paintProgress);
    video.addEventListener('durationchange', paintProgress);
    video.addEventListener('play', setPlayingState);
    video.addEventListener('pause', setPlayingState);
    video.addEventListener('ended', setPlayingState);
    video.addEventListener('ratechange', () => {
      speedBtn.textContent = `${video.playbackRate}x`;
      options.forEach(({ rate, option }) => option.setAttribute('aria-checked', String(rate === video.playbackRate)));
    });
    video.addEventListener('error', () => {
      console.warn(`The local video "${src}" could not be loaded.`);
    });
    wrap.addEventListener('pointermove', wake);
    wrap.addEventListener('focusin', wake);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);

    localCleanup = () => {
      window.clearTimeout(idleTimer);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      if (fsElement() === wrap) {
        try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (error) { /* ignore */ }
      }
      video.pause();
      video.removeAttribute('src');
      video.load();   /* releases the file so playback and buffering stop completely */
      wrap.remove();
    };

    paintProgress();
    const attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(() => { /* autoplay blocked: user can press play */ });
  }

  /* ----- popup open / close ----- */
  function teardownPlayers() {
    playSession += 1;
    destroyYouTube();
    if (localCleanup) { const cleanup = localCleanup; localCleanup = null; cleanup(); }
    modalVideo.textContent = '';
  }

  function playStory() {
    if (modalOpen) return;
    const story = stories[activeStory];
    const source = story && story.source;
    if (!source) {
      console.warn(`No playable video source for "${story ? story.name : 'story'}".`);
      return;
    }
    if (source.type === 'youtube' && !IS_HTTP) {
      console.warn('Opened from file://. The popup opens, but YouTube refuses embeds without an http(s) origin (error 153); serve the site over http(s), e.g. "python -m http.server".');
    }
    modalOpener = document.activeElement;
    modalOpen = true;
    teardownPlayers();
    const session = playSession;
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('media-open');
    window.requestAnimationFrame(() => {
      if (!modalOpen || session !== playSession) return;
      modalEl.classList.add('ts-modal-open');
      modalClose.focus({ preventScroll: true });
    });
    /* the player is created only now that the popup is open */
    if (source.type === 'youtube') startYouTube(source.id, session);
    else startLocal(source.src);
  }

  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modalEl.classList.remove('ts-modal-open');
    modalEl.setAttribute('aria-hidden', 'true');
    teardownPlayers();   /* destroys the YouTube player / releases the local file: playback stops completely */
    document.body.classList.remove('media-open');
    if (modalOpener && modalOpener.focus) modalOpener.focus({ preventScroll: true });
    modalOpener = null;
  }

  /* switch to the previous / next student while the popup is open */
  function switchModalStory(delta) {
    if (!modalOpen) return;
    selectStory(activeStory + delta, delta);   /* updates the story behind the popup (wraps around) */
    const story = stories[activeStory];
    const source = story && story.source;
    teardownPlayers();                         /* destroys the current YouTube / local player */
    if (!source) {
      console.warn(`No playable video source for "${story ? story.name : 'story'}".`);
      return;
    }
    const session = playSession;
    if (source.type === 'youtube') startYouTube(source.id, session);
    else startLocal(source.src);
  }

  byId('ts-modal-prev').addEventListener('click', () => switchModalStory(-1));
  byId('ts-modal-next').addEventListener('click', () => switchModalStory(1));

  modalClose.addEventListener('click', closeModal);
  modalEl.addEventListener('click', (event) => { if (!event.target.closest('.ts-modal-card')) closeModal(); });
  modalEl.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = Array.from(modalEl.querySelectorAll('button, input, iframe')).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  posterEl.addEventListener('click', playStory);
  byId('ts-prev').addEventListener('click', () => selectStory(activeStory - 1, -1));
  byId('ts-next').addEventListener('click', () => selectStory(activeStory + 1, 1));

  /* Arrow keys work while this section is on screen, but never steal them from the
     admission form, the programme filters, open dialogs or other widgets. */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeModal(); return; }
    if (isModalOpen()) {
      /* popup open: left / right arrows switch student (the seek slider keeps its own arrow keys) */
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest && event.target.closest('input[type="range"]')) return;
      event.preventDefault();
      switchModalStory(event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!storiesSection.contains(event.target)) {
      const bounds = storiesSection.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (bounds.top > middle || bounds.bottom < middle) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.target.closest && event.target.closest('input, select, textarea, summary, [contenteditable], [role="tab"], [role="slider"]')) return;
    }
    if (event.key === 'ArrowRight') selectStory(activeStory + 1, 1);
    else selectStory(activeStory - 1, -1);
  });

  /* touch swipe on the thumbnail */
  let swipeStartX = 0;
  let swipeStartY = 0;
  posterEl.addEventListener('touchstart', (event) => {
    swipeStartX = event.touches[0].clientX;
    swipeStartY = event.touches[0].clientY;
  }, { passive: true });
  posterEl.addEventListener('touchend', (event) => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStartX;
    const dy = touch.clientY - swipeStartY;
    if (Math.abs(dx) > 56 && Math.abs(dy) < 40) selectStory(activeStory + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  /* Entrance animations were designed for page load; this section sits far down the page,
     so they start when it first scrolls into view. */
  storiesSection.classList.add('ts-js');
  selectStory(0, 1, true);
  const startStories = () => {
    storiesSection.classList.add('ts-inview');
    window.setTimeout(() => { placeLens(); lensEl.classList.add('ts-ready'); }, 900);
  };
  if ('IntersectionObserver' in window) {
    const storiesObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        storiesObserver.disconnect();
        startStories();
      }
    }, { threshold: 0.15 });
    storiesObserver.observe(storiesSection);
  } else {
    startStories();
  }
}

/* ---------- Recruiters (infinity carousel) ----------
   Self-contained: runs only when the section exists, keeps every name private to this closure. */
(function initRecruiters() {
    const root = document.getElementById('recruiters');
    const tracks = root ? root.querySelectorAll('.rcr-track') : [];
    if (!root || tracks.length < 2 || root.dataset.rcrInit) return;
    root.dataset.rcrInit = '1';
    const scene = document.getElementById('rcr-in');

    /* ===== CONFIG: easy to tweak ===== */
    const CONFIG = {
        basePath: 'assets/recruiters/',  /* folder that holds the logo files */
        minPerSet: 1                     /* floor only; the real repeat count is measured so a set always out-spans its row */
    };

    /* ===== Recruiter list: add one line per logo, nothing else needs to change. [name, file] ===== */
    const RECRUITERS = [
        ['Justdial', 'recruiter-06.webp'], ['Tata Consultancy Services', 'recruiter-02.webp'],
        ['Lenskart', 'recruiter-07.webp'], ['Tech Mahindra', 'recruiter-05.webp'],
        ['Vivo', 'recruiter-11.webp'], ['ICICI Securities', 'recruiter-18.webp'],
        ['HCL', 'recruiter-04.webp'], ['Yokohama', 'recruiter-09.webp'],
        ['KENT', 'recruiter-10.webp'],
        ['Infosys', 'recruiter-01.webp'], ['Wipro', 'recruiter-03.webp'], ['ITC', 'recruiter-08.webp']
    ].map(([name, f]) => ({ name, src: CONFIG.basePath + f }));

    /* Preload every logo; a file that fails to load is skipped (and reported) instead of leaving a blank card */
    const check = (r) => new Promise((res) => {
        const i = new Image();
        i.onload = () => res(true);
        i.onerror = () => { console.warn('Recruiter logo not found:', r.src); res(false); };
        i.src = r.src;
    });

    /* Each row gets its own logos (the list is split in half, so every logo is used once before any repeats).
       A track holds two identical sets and slides one full set, then restarts invisibly. */
    function fill(track, list, repeats) {
        const set = [];
        for (let k = 0; k < repeats; k++) set.push(...list);
        const frag = document.createDocumentFragment();
        for (let copy = 0; copy < 2; copy++) {
            set.forEach((r) => {
                const li = document.createElement('li');
                li.className = 'rcr-item';
                li.setAttribute('role', 'listitem');
                const hidden = copy === 1;
                if (hidden) li.setAttribute('aria-hidden', 'true');
                li.innerHTML = `<div class="rcr-card"><div class="rcr-face"><img src="${r.src}" alt="${hidden ? '' : r.name}" width="325" height="185" decoding="async"></div></div>`;
                frag.appendChild(li);
            });
        }
        track.replaceChildren(frag);
    }

    let rows = [];
    function build(pool) {
        const half = Math.ceil(pool.length / 2);
        rows = [pool.slice(0, half), pool.slice(half)].map((l) => (l.length ? l : pool));
        layout();
    }
    /* One set must be at least as wide as its row, otherwise the loop would show a gap.
       Measure it, and repeat the row's own logos only as many times as that takes. */
    function layout() {
        tracks.forEach((track, i) => {
            const list = rows[i];
            if (!list) return;
            let repeats = CONFIG.minPerSet;
            fill(track, list, repeats);
            const setW = track.offsetWidth / 2, rowW = track.parentElement.clientWidth;
            if (setW > 0 && setW < rowW) { repeats = Math.ceil(rowW / setW) * CONFIG.minPerSet; fill(track, list, repeats); }
        });
    }
    let lastW = 0, rz = 0;
    const onResize = () => {
        cancelAnimationFrame(rz);
        rz = requestAnimationFrame(() => {
            const w = tracks[0].parentElement.clientWidth;
            if (rows.length && Math.abs(w - lastW) > 1) { lastW = w; layout(); }
        });
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(scene); else addEventListener('resize', onResize);

    /* Pause the slide while the section is off-screen */
    if (window.IntersectionObserver) {
        new IntersectionObserver((en) => {
            scene.classList.toggle('rcr-off', !en.some((x) => x.isIntersecting));
        }, { rootMargin: '80px' }).observe(scene);
    }

    Promise.all(RECRUITERS.map(check)).then((ok) => {
        const good = RECRUITERS.filter((_, i) => ok[i]);
        build(good.length ? good : RECRUITERS); lastW = tracks[0].parentElement.clientWidth;
        scene.classList.add('rcr-ready');
    });
})();

/* ================= CAMPUS GALLERY (04) – self-contained, all ids/classes prefixed gl- ================= */
(() => {
  'use strict';

  /* =====================================================================
     CONFIG
     Each category reads ONLY from its own folder:  assets/gallery/<Label>/1.jpg, 2.jpg …
     Folder names are matched case-insensitively and with space / - / _ variants,
     e.g. "College Life", "College-Life", "college_life".
     ===================================================================== */
  const CONFIG = {
    dir: 'assets/gallery/',
    manifest: 'manifest.json',            // written by generate-gallery-manifest.js (only needed on hosts with no folder listing)
    exts: ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'jfif', 'bmp', 'svg', 'apng'],   // priority order if a number exists in several formats
    probeGap: 5,                          // stop probing after this many missing numbers in a row
    probeMax: 400
  };
  const CATEGORIES = [
    { label: 'Infra' }, { label: 'Hostel' }, { label: 'Hospital' }, { label: 'Events' }, { label: 'College Life' }
  ];
  const EASE = 'cubic-bezier(.22,.8,.24,1)';

  /* ---------- helpers ---------- */
  const $ = (id) => document.getElementById('gl-' + id);   // all gallery ids carry the gl- prefix
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FILE_RE = new RegExp('^(\\d+)\\.(' + CONFIG.exts.join('|') + ')$', 'i');
  const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');
  const isAbs = (f) => /^(https?:)?\/\//.test(f) || f.startsWith('/');

  /* One cached probe per URL: resolves {w,h} or null. Used for discovery, aspect ratios and preloading. */
  const imgCache = new Map();
  function probeImg(src) {
    if (!imgCache.has(src)) {
      imgCache.set(src, new Promise((res) => {
        const im = new Image();
        im.onload = () => res({ w: im.naturalWidth || 4, h: im.naturalHeight || 3 });
        im.onerror = () => res(null);
        im.decoding = 'async';
        im.src = src;
      }));
    }
    return imgCache.get(src);
  }

  /* =====================================================================
     IMAGE DISCOVERY (per category folder)
     1. live directory listing   → picks up new photos instantly
     2. manifest.json            → static hosts (run generate-gallery-manifest.js); numbers beyond it are still probed
     3. numbered probing         → 1.*, 2.*, 3.* … works anywhere, including file://
     ===================================================================== */
  function folderVariants(label) {
    const set = new Set();
    [label, label.replace(/\s+/g, '-'), label.replace(/\s+/g, '_'), label.replace(/\s+/g, '')].forEach((v) => { set.add(v); set.add(v.toLowerCase()); });
    return [...set];
  }

  /* One entry per photo number, sorted numerically (jpg > jpeg > png > webp if a number exists twice). */
  function normalise(entries, base) {
    const rank = (f) => CONFIG.exts.indexOf(f.split('.').pop().toLowerCase());
    const byNum = new Map();
    for (const e of entries) {
      const file = String(e.file), name = file.split('/').pop(), m = FILE_RE.exec(name);
      if (!m) continue;
      const n = parseInt(m[1], 10);
      const src = e.src || (isAbs(file) ? file : file.includes('/') ? CONFIG.dir + encPath(file) : base + encodeURIComponent(file));
      const cur = byNum.get(n);
      if (!cur || rank(name) < rank(cur.file)) byNum.set(n, { n, file: name, src, ar: e.ar || 0 });
    }
    return [...byNum.values()].sort((a, b) => a.n - b.n);
  }

  async function listing(base) {
    try {
      const r = await fetch(base, { cache: 'no-cache' });
      if (!r.ok || !/html/i.test(r.headers.get('content-type') || '')) return null;
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      const files = [...doc.querySelectorAll('a[href]')].map((a) => {
        try { return decodeURIComponent(a.getAttribute('href').split(/[?#]/)[0].split('/').filter(Boolean).pop() || ''); } catch { return ''; }
      });
      const out = normalise(files.map((file) => ({ file })), base);
      return out.length ? out : null;
    } catch { return null; }
  }

  let globalMan;
  const loadGlobal = () => globalMan || (globalMan = fetch(CONFIG.dir + CONFIG.manifest, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  const nk = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const toEntries = (v) => (Array.isArray(v) ? v : (v && (v.images || v.files || v.items)) || []).map((x) => (typeof x === 'string' ? { file: x } : x)).filter((x) => x && x.file);

  async function fromManifest(cat, bases) {
    const g = await loadGlobal();
    if (g && typeof g === 'object' && !Array.isArray(g)) {
      const root = g.categories || g.folders || g;
      const key = Object.keys(root).find((k) => nk(k) === nk(cat.label));
      if (key) {
        const base = CONFIG.dir + encodeURIComponent(key) + '/';
        const out = normalise(toEntries(root[key]), base);
        if (out.length) return { items: out, base };
      }
    }
    const per = await Promise.all(bases.map(async (b) => {
      try {
        const r = await fetch(b + CONFIG.manifest, { cache: 'no-cache' });
        if (!r.ok) return null;
        const out = normalise(toEntries(await r.json()), b);
        return out.length ? { items: out, base: b } : null;
      } catch { return null; }
    }));
    return per.find(Boolean) || null;
  }

  /* Ask for start.*, start+1.* … (every supported extension, tried in parallel) until `gap` numbers in a row are missing.
     `known` (optional) maps numbers already listed in a manifest, so they count as hits without being requested again. */
  async function probeFrom(base, start, hint, gap, known) {
    const variants = [...CONFIG.exts, ...['jpg', 'jpeg', 'png', 'webp'].map((e) => e.toUpperCase())];
    let last = hint || null;                                          // try the extension that worked last first
    const one = async (n) => {
      if (known && known.has(n)) return known.get(n);
      const order = last ? [last, ...variants.filter((v) => v !== last)] : variants;
      const res = await Promise.all(order.map((ext) => probeImg(`${base}${n}.${ext}`)));
      const i = res.findIndex(Boolean);
      if (i < 0) return null;
      last = order[i];
      return { n, file: `${n}.${order[i]}`, src: `${base}${n}.${order[i]}`, ar: res[i].w / res[i].h };
    };
    const found = []; let miss = 0, n = start;
    while (miss < gap && n <= CONFIG.probeMax) {
      const batch = await Promise.all(Array.from({ length: gap }, (_, k) => one(n + k)));
      for (const hit of batch) { if (hit) { found.push(hit); miss = 0; } else if (++miss >= gap) break; }
      n += gap;
    }
    return found;
  }

  async function discover(cat) {
    const bases = folderVariants(cat.label).map((f) => CONFIG.dir + encodeURIComponent(f) + '/');
    const lists = await Promise.all(bases.map(listing));
    const live = lists.find(Boolean);
    if (live) return live;

    const man = await fromManifest(cat, bases);
    if (man) {                                                         // manifest + probing, so photos added later (any number / extension) are still found
      const known = new Map(man.items.map((e) => [e.n, e]));
      const found = await probeFrom(man.base, 1, man.items[0].file.split('.').pop(), CONFIG.probeGap, known);
      return normalise([...man.items, ...found], man.base);
    }

    const seeds = await Promise.all(bases.map(async (b) => ({ b, hit: (await probeFrom(b, 1, null, 2))[0] })));
    const seed = seeds.find((s) => s.hit);
    if (!seed) return [];
    return normalise(await probeFrom(seed.b, 1, seed.hit.file.split('.').pop(), CONFIG.probeGap), seed.b);
  }

  /* =====================================================================
     LAYOUT ENGINE — justified editorial rows
     Every row is stretched to the full grid width and every photo keeps its own
     aspect ratio, so edges align perfectly with no gaps or empty corners.
     A small dynamic-programming pass picks the row breaks that keep row heights
     closest to a comfortable target, which mixes portrait / landscape / square
     photos into a balanced composition.
     ===================================================================== */
  /* LAYOUT-START */
  function metrics(W) {
    const mobile = W < 560, tablet = W < 900;
    const target = mobile ? W * 0.62 : tablet ? W * 0.27 : Math.min(300, Math.max(190, W * 0.225));
    return { g: mobile ? 8 : tablet ? 10 : 12, kmax: mobile ? 2 : 3, target, maxH: target * 1.75, batch: 5, mobile };
  }

  function partition(ars, W, m) {
    const n = ars.length, dp = Array(n + 1).fill(1e9), from = Array(n + 1).fill(1);
    dp[0] = 0;
    for (let i = 1; i <= n; i++) {
      for (let k = 1; k <= Math.min(m.kmax, i); k++) {
        let sum = 0;
        for (let j = i - k; j < i; j++) sum += ars[j];
        const h = (W - m.g * (k - 1)) / sum;
        let c = Math.pow((h - m.target) / m.target, 2);
        if (h > m.maxH) c += 2 + (h - m.maxH) / m.target;
        if (h < m.target * 0.55) c += 1;
        if (k === 1) c += 0.25;
        if (dp[i - k] + c < dp[i]) { dp[i] = dp[i - k] + c; from[i] = k; }
      }
    }
    const rows = [];
    for (let i = n; i > 0; i -= from[i]) rows.unshift(from[i]);
    return rows;
  }

  /* batches: array of arrays of {ar}. Earlier batches never move when a new one is appended. */
  function computeLayout(batches, W) {
    const m = metrics(W), pos = [];
    let y = 0;
    batches.forEach((batch) => {
      const ars = batch.map((it) => Math.min(2.8, Math.max(0.5, it.ar || 1.5)));
      let idx = 0;
      partition(ars, W, m).forEach((k) => {
        const rs = ars.slice(idx, idx + k), sum = rs.reduce((a, b) => a + b, 0);
        const fit = (W - m.g * (k - 1)) / sum, h = Math.min(fit, m.maxH), clamped = h < fit - 0.5, hr = Math.round(h);
        let x = clamped ? (W - (sum * h + m.g * (k - 1))) / 2 : 0;
        rs.forEach((a, j) => {
          const xr = Math.round(x), wr = (!clamped && j === k - 1) ? Math.round(W) - xr : Math.round(a * h);
          pos.push({ x: xr, y, w: wr, h: hr });
          x += a * h + m.g;
        });
        y += hr + m.g; idx += k;
      });
    });
    return { pos, height: Math.max(0, y - m.g), m };
  }
  /* LAYOUT-END */

  /* =====================================================================
     STATE + DOM
     ===================================================================== */
  const grid = $('grid'), track = $('track'), filters = $('filters'), thumb = $('thumb'), face = $('face');
  const more = $('more'), moreBtn = $('moreBtn'), live = $('live');

  const cats = CATEGORIES.map((c, i) => ({ ...c, i, items: [], cursor: 0, loaded: false, ready: null }));
  let active = -1, token = 0;
  let tiles = [], batches = [], skTiles = [], emptyEl = null;

  track.insertAdjacentHTML('beforeend', cats.map((c) =>
    `<button class="gl-tab" type="button" role="tab" id="gl-tab-${c.i}" data-i="${c.i}" aria-selected="false" aria-controls="grid" tabindex="-1"><span>${esc(c.label)}</span></button>`
  ).join(''));
  const tabs = [...track.querySelectorAll('.gl-tab')];

  const gridW = () => grid.clientWidth || 1000;
  const place = (el, p) => { if (!p) return; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.width = p.w + 'px'; el.style.height = p.h + 'px'; };

  function applyLayout() {
    const W = grid.clientWidth;
    if (!W) return;
    if (tiles.length) {
      const { pos, height } = computeLayout(batches, W);
      tiles.forEach((t, i) => place(t.el, pos[i]));
      grid.style.height = height + 'px';
    }
    if (skTiles.length) {
      const { pos, height } = computeLayout([skTiles.map((s) => ({ ar: s.ar }))], W);
      skTiles.forEach((s, i) => place(s.el, pos[i]));
      if (!tiles.length) grid.style.height = height + 'px';
    }
  }

  /* ---------- animated active indicator ---------- */
  let thumbW = 0;
  function moveThumb(animate) {
    const t = tabs[active];
    if (!t) return;
    const x = t.offsetLeft, y = t.offsetTop, w = t.offsetWidth, h = t.offsetHeight;
    if (animate && thumbW && !RM.matches && thumb.animate) {
      const tr = track.getBoundingClientRect(), r = thumb.getBoundingClientRect();     // start from where the indicator visually is
      thumb.animate([
        { transform: `translate(${r.left - tr.left}px, ${r.top - tr.top}px)`, width: r.width + 'px', height: r.height + 'px' },
        { transform: `translate(${x}px, ${y}px)`, width: w + 'px', height: h + 'px' }
      ], { duration: 640, easing: 'cubic-bezier(.62,.02,.18,1.06)' });
      face.animate([
        { transform: 'perspective(520px) rotateX(0deg) scaleY(1)' },
        { transform: 'perspective(520px) rotateX(-64deg) scaleY(.94)', offset: 0.42 },
        { transform: 'perspective(520px) rotateX(0deg) scaleY(1)' }
      ], { duration: 640, easing: 'ease-in-out' });
    }
    thumb.style.transform = `translate(${x}px, ${y}px)`;
    thumb.style.width = w + 'px';
    thumb.style.height = h + 'px';
    thumbW = w;
    if (animate && filters.scrollWidth > filters.clientWidth + 1) {
      filters.scrollTo({ left: Math.max(0, x + 6 - (filters.clientWidth - w) / 2), behavior: RM.matches ? 'auto' : 'smooth' });
    }
  }

  function setCount(cat) {
    const t = tabs[cat.i];
    t.setAttribute('aria-label', cat.items.length ? `${cat.label}, ${cat.items.length} photographs` : cat.label);
    requestAnimationFrame(() => moveThumb(false));
  }

  /* ---------- tiles ---------- */
  const EXPAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';

  function makeTile(cat, item, eager) {
    const idx = cat.items.indexOf(item);
    const el = document.createElement('figure');
    el.className = 'gl-tile';
    el.innerHTML =
      `<button class="gl-tile-in" type="button" aria-label="Open photograph ${idx + 1} of ${cat.items.length}, ${esc(cat.label)}">` +
      `<img src="${esc(item.src)}" alt="${esc(cat.label)} — TMU campus photograph ${idx + 1}" decoding="async" ${eager ? '' : 'loading="lazy"'} draggable="false">` +
      `<span class="gl-cap"><i class="gl-ex">${EXPAND}</i></span></button>`;
    const inner = el.querySelector('.gl-tile-in'), img = el.querySelector('img');
    const ready = () => el.classList.add('gl-ready');
    if (img.complete && img.naturalWidth) ready();
    else { img.addEventListener('load', ready, { once: true }); img.addEventListener('error', ready, { once: true }); }
    inner.addEventListener('click', () => openLB(cat, cat.items.indexOf(item), inner));
    return { el, inner, item, anim: null };
  }

  function showSkeleton() {
    if (skTiles.length) return;
    const sm = metrics(gridW());
    const skAr = sm.mobile ? [1.5, 1.5, 0.8, 0.8] : [1.5, 1.5, 0.8, 1.5, 1.5, 1.2].slice(0, sm.batch);   // phones: 3 rows
    skTiles = skAr.map((ar) => {
      const el = document.createElement('figure');
      el.className = 'gl-tile gl-sk';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<span class="gl-tile-in"></span>';
      grid.append(el);
      return { el, ar };
    });
    applyLayout();
  }
  function clearSkeleton(fade) {
    const old = skTiles; skTiles = [];
    old.forEach((s) => {
      if (fade && !RM.matches && s.el.animate) s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => s.el.remove()).catch(() => s.el.remove());
      else s.el.remove();
    });
  }

  /* ---------- batches ---------- */
  async function takeBatch(cat) {
    const m = metrics(gridW());
    const firstView = cat.cursor === 0;
    /* Phones: the first view is probed up to 6 photos (3 rows x 2 max), then trimmed to exactly 3 rows;
       "See More" then takes every remaining photo. Larger screens keep the original batch of 5. */
    const size = m.mobile ? (firstView ? 6 : Infinity) : m.batch;
    const out = []; let p = cat.cursor;
    while (out.length < size && p < cat.items.length) {
      const slice = cat.items.slice(p, p + (size - out.length));
      const ok = await Promise.all(slice.map(async (it) => {
        if (it.ar) return true;
        const d = await probeImg(it.src);
        if (d) it.ar = d.w / d.h;
        return !!d;
      }));
      slice.forEach((it, k) => { if (ok[k]) out.push(it); else it.bad = true; });
      p += slice.length;
    }
    cat.items = cat.items.filter((it) => !it.bad);                        // broken files are skipped, never blank cards
    if (m.mobile && firstView && out.length > 3) {
      const W = gridW(), rowsOf = (n) => partition(out.slice(0, n).map((it) => Math.min(2.8, Math.max(0.5, it.ar || 1.5))), W, m).length;
      let n = out.length;
      while (n > 3 && rowsOf(n) !== 3) n--;                               // largest first view that is exactly 3 rows
      if (rowsOf(n) !== 3) { n = out.length; while (n > 1 && rowsOf(n) > 3) n--; }
      out.length = n;
    }
    cat.cursor += out.length;
    return out;
  }

  /* Reveal tiles. mode 'flip' = category switch, 'rise' = first load / See More. */
  function enter(cat, batch, { mode, dir = 1, delay = 0 }) {
    const eager = batches.length === 0;
    batches.push(batch);
    const created = batch.map((it) => makeTile(cat, it, eager));
    created.forEach((t) => grid.append(t.el));
    tiles.push(...created);
    applyLayout();
    if (RM.matches) return created;
    created.forEach((t, j) => {
      const order = mode === 'flip' && dir < 0 ? created.length - 1 - j : j;
      const kf = mode === 'flip'
        ? [{ opacity: 0, transform: `perspective(1100px) translateX(${dir * 30}px) rotateY(${dir * 74}deg) scale(.94)` },
           { opacity: 1, transform: 'perspective(1100px) translateX(0px) rotateY(0deg) scale(1)' }]
        : [{ opacity: 0, transform: 'perspective(1100px) translateY(36px) rotateX(-12deg) scale(.95)' },
           { opacity: 1, transform: 'perspective(1100px) translateY(0px) rotateX(0deg) scale(1)' }];
      t.anim = t.inner.animate(kf, { duration: mode === 'flip' ? 820 : 720, delay: delay + order * 70, easing: EASE, fill: 'backwards' });
      t.anim.finished.then(() => { t.anim = null; }).catch(() => {});
    });
    return created;
  }

  /* Move the current tiles into a "leaving" state and flip them away. Returns total animation time (ms). */
  function leave(dir) {
    const old = tiles; tiles = []; batches = [];
    if (emptyEl) { emptyEl.remove(); emptyEl = null; }
    if (!old.length) return 0;
    if (RM.matches) { old.forEach((t) => t.el.remove()); return 0; }
    old.forEach((t, j) => {
      if (t.anim) { t.anim.cancel(); t.anim = null; }
      t.el.classList.add('gl-leaving');
      const order = dir < 0 ? old.length - 1 - j : j;
      const a = t.inner.animate([
        { opacity: 1, transform: 'perspective(1100px) translateX(0px) rotateY(0deg) scale(1)' },
        { opacity: 0, transform: `perspective(1100px) translateX(${-dir * 26}px) rotateY(${-dir * 72}deg) scale(.94)` }
      ], { duration: 420, delay: order * 42, easing: 'cubic-bezier(.5,0,.75,.35)', fill: 'forwards' });
      a.finished.then(() => t.el.remove()).catch(() => t.el.remove());
    });
    return 420 + (old.length - 1) * 42;
  }

  /* ---------- See More ---------- */
  function updateMore() {
    const cat = cats[active];
    if (!cat) return;
    const total = cat.items.length, left = total - cat.cursor;
    more.classList.toggle('gl-off', left <= 0);
    moreBtn.disabled = left <= 0;
  }

  let moreBusy = false;
  async function revealMore() {
    const cat = cats[active];
    if (moreBusy || !cat || cat.cursor >= cat.items.length) return;
    moreBusy = true; moreBtn.classList.add('gl-busy'); moreBtn.setAttribute('aria-busy', 'true');
    const my = token;
    const batch = await takeBatch(cat);
    moreBusy = false; moreBtn.classList.remove('gl-busy'); moreBtn.removeAttribute('aria-busy');
    if (my !== token) return;
    if (batch.length) {
      const created = enter(cat, batch, { mode: 'rise' });
      const first = created[0];
      first.inner.focus({ preventScroll: true });
      const r = first.el.getBoundingClientRect();
      if (r.top > innerHeight * 0.62 || r.top < 0) scrollBy({ top: r.top - innerHeight * 0.3, behavior: RM.matches ? 'auto' : 'smooth' });
      live.textContent = `${cat.label}: showing ${cat.cursor} of ${cat.items.length} photographs.`;
    }
    updateMore();
  }
  moreBtn.addEventListener('click', revealMore);

  /* ---------- switching categories ---------- */
  async function activate(ci) {
    if (ci === active) return;
    const my = ++token, prev = active, cat = cats[ci];
    active = ci;
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === ci)); t.tabIndex = i === ci ? 0 : -1; });
    grid.setAttribute('aria-labelledby', `gl-tab-${ci}`);
    moveThumb(prev >= 0);

    const dir = prev < 0 ? 1 : Math.sign(ci - prev) || 1;
    const t0 = performance.now(), outMs = leave(dir);
    more.classList.add('gl-off');
    if (!cat.loaded) showSkeleton();
    await cat.ready;
    if (my !== token) return;

    cat.cursor = 0;                                                       // every visit starts with the first 5–6 photos
    const batch = await takeBatch(cat);
    if (my !== token) return;

    clearSkeleton(true);
    if (!batch.length) {
      emptyEl = document.createElement('p');
      emptyEl.className = 'gl-empty-note';
      emptyEl.textContent = `Photographs for ${cat.label} will appear here once they are added to ${CONFIG.dir}${cat.label}/ (1.jpg, 2.jpg …).`;
      grid.append(emptyEl);
      grid.style.height = '240px';
      updateMore();
      return;
    }
    const wait = Math.max(0, outMs * 0.55 - (performance.now() - t0));      // new photos start while the last old ones are still turning away
    enter(cat, batch, { mode: prev < 0 ? 'rise' : 'flip', dir, delay: wait });
    updateMore();
    live.textContent = `${cat.label}: showing ${cat.cursor} of ${cat.items.length} photographs.`;
  }

  tabs.forEach((t) => t.addEventListener('click', () => activate(+t.dataset.i)));
  track.addEventListener('keydown', (e) => {
    const k = e.key, i = active;
    let n = -1;
    if (k === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (k === 'Home') n = 0;
    else if (k === 'End') n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault(); tabs[n].focus(); activate(n);
  });

  let lastW = 0;
  new ResizeObserver(() => { const w = grid.clientWidth; if (w !== lastW) { lastW = w; applyLayout(); moveThumb(false); } }).observe(grid);
  new ResizeObserver(() => moveThumb(false)).observe(track);

  /* =====================================================================
     LIGHTBOX
     ===================================================================== */
  const lb = { el: $('lb'), stage: $('lbStage'), bg: $('lbBg'), count: $('lbCount'), cat: $('lbCat'), prev: $('lbPrev'), next: $('lbNext'), close: $('lbClose'), spin: $('lbSpin') };
  let lbOpen = false, lbCat = null, lbIdx = 0, lbCur = null, lbSeq = 0, lbOpener = null, lbMoved = false, spinT = 0;

  function lockScroll(on) {
    const root = document.documentElement;
    if (on) { const sw = innerWidth - root.clientWidth; root.classList.add('gl-lock'); if (sw > 0) root.style.paddingRight = sw + 'px'; }
    else { root.classList.remove('gl-lock'); root.style.paddingRight = ''; }
  }

  function openLB(cat, idx, opener) {
    lbCat = cat; lbOpener = opener; lbOpen = true;
    lockScroll(true);
    lb.el.classList.add('gl-open'); lb.el.setAttribute('aria-hidden', 'false');
    lb.cat.textContent = cat.label;
    showLB(idx, 0);
    lb.close.focus({ preventScroll: true });
  }

  function closeLB() {
    if (!lbOpen) return;
    lbOpen = false; lbSeq++;
    lb.el.classList.remove('gl-open'); lb.el.setAttribute('aria-hidden', 'true');
    lockScroll(false);
    clearTimeout(spinT); lb.spin.classList.remove('gl-on');
    if (lbOpener && lbOpener.isConnected) lbOpener.focus({ preventScroll: true });
    setTimeout(() => { if (!lbOpen) { lb.stage.textContent = ''; lbCur = null; lb.bg.removeAttribute('src'); } }, 520);
  }

  async function showLB(i, dir) {
    const items = lbCat.items, n = items.length;
    if (!n) return;
    i = ((i % n) + n) % n; lbIdx = i;
    const seq = ++lbSeq, it = items[i];
    lb.count.textContent = `${pad(i + 1)} / ${pad(n)}`;
    clearTimeout(spinT); spinT = setTimeout(() => lb.spin.classList.add('gl-on'), 220);

    const ok = !!(await probeImg(it.src));
    if (seq !== lbSeq) return;
    clearTimeout(spinT); lb.spin.classList.remove('gl-on');

    let el;
    if (ok) {
      el = new Image();
      el.className = 'gl-lb-img'; el.alt = `${lbCat.label} — TMU campus photograph ${i + 1} of ${n}`; el.draggable = false; el.decoding = 'async';
      el.src = it.src;
      try { await el.decode(); } catch { /* shown regardless */ }
      if (seq !== lbSeq) return;
      lb.bg.src = it.src;
    } else {
      el = document.createElement('p'); el.className = 'gl-lb-err'; el.textContent = 'This photograph could not be loaded.';
    }

    const old = lbCur; lbCur = el;
    lb.stage.append(el);
    if (RM.matches || !el.animate) { if (old) old.remove(); }
    else {
      el.animate(dir
        ? [{ opacity: 0, transform: `translateX(${dir * 70}px) scale(.97)` }, { opacity: 1, transform: 'translateX(0) scale(1)' }]
        : [{ opacity: 0, transform: 'translateY(18px) scale(.94)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: 520, easing: EASE });
      if (old) {
        const from = old.style.transform || 'translateX(0) scale(1)';
        old.style.transform = '';
        old.animate([{ opacity: 1, transform: from }, { opacity: 0, transform: `translateX(${-(dir || 1) * 70}px) scale(.97)` }],
          { duration: 380, easing: EASE, fill: 'forwards' }).finished.then(() => old.remove()).catch(() => old.remove());
      }
    }
    [i + 1, i - 1].forEach((k) => { const nb = items[((k % n) + n) % n]; if (nb) probeImg(nb.src); });   // warm the neighbours
  }

  const go = (d) => { if (lbOpen && lbCat.items.length > 1) showLB(lbIdx + d, d); };
  lb.prev.addEventListener('click', () => go(-1));
  lb.next.addEventListener('click', () => go(1));
  lb.close.addEventListener('click', closeLB);
  lb.stage.addEventListener('click', (e) => { if (lbMoved) { lbMoved = false; return; } if (e.target === lb.stage) closeLB(); });
  lb.el.addEventListener('click', (e) => { if (e.target === lb.el) closeLB(); });

  document.addEventListener('keydown', (e) => {
    if (!lbOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLB(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') { e.preventDefault(); showLB(0, -1); }
    else if (e.key === 'End') { e.preventDefault(); showLB(lbCat.items.length - 1, 1); }
    else if (e.key === 'Tab') {
      const f = [lb.close, lb.prev, lb.next], i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === -1 || i === f.length - 1 ? 0 : i + 1)].focus();
    }
  });

  /* touch / mouse swipe: the photo follows the finger, then slides to the neighbour */
  let sx = 0, sy = 0, dragging = false, down = false;
  lb.stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    down = true; dragging = false; lbMoved = false; sx = e.clientX; sy = e.clientY;
  });
  lb.stage.addEventListener('pointermove', (e) => {
    if (!down || !lbCur) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { dragging = true; lbMoved = true; try { lb.stage.setPointerCapture(e.pointerId); } catch {} }
    if (dragging) { lbCur.style.transition = 'none'; lbCur.style.transform = `translateX(${dx}px)`; }
  });
  const endDrag = (e) => {
    if (!down) return;
    down = false;
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 70 && lbCat.items.length > 1) go(dx < 0 ? 1 : -1);
    else if (lbCur) { lbCur.style.transition = 'transform .35s ' + EASE; lbCur.style.transform = ''; }
  };
  lb.stage.addEventListener('pointerup', endDrag);
  lb.stage.addEventListener('pointercancel', endDrag);

  /* =====================================================================
     START — discover every category folder in parallel, show the first one immediately
     ===================================================================== */
  cats.forEach((c) => {
    c.ready = discover(c).then((list) => { c.items = list; }).catch(() => { c.items = []; }).then(() => { c.loaded = true; setCount(c); });
  });
  activate(0);
})();

/* ================= FAQ ACCORDION (05) – self-contained ================= */
(() => {
      'use strict';
      const root = document.querySelector('[data-faq]');
      if (!root) return;
      const items = [...root.querySelectorAll('.faq-item')];
      const btns = items.map((i) => i.querySelector('.faq-q'));
      const aside = root.querySelector('.faq-aside');
      const segs = [...root.querySelectorAll('.faq-segs i')];
      const list = root.querySelector('.faq-list');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
      let open = -1, touched = false;

      root.classList.add('faq-js');

      const sync = (i) => {                       // keep the side card in step with the open question
        aside.style.setProperty('--idx', i);
        segs.forEach((s, k) => s.classList.toggle('is-on', k <= i));
      };
      const set = (i, on) => {
        items[i].classList.toggle('is-open', on);
        btns[i].setAttribute('aria-expanded', String(on));
      };
      const toggle = (i, user) => {
        if (user) touched = true;
        const closing = open === i;
        if (open > -1) set(open, false);
        open = closing ? -1 : i;
        if (!closing) { set(i, true); sync(i); }
        aside.classList.toggle('is-idle', open === -1);
        if (!closing && user) {                   // stacked (mobile) layout: bring the opened row back into view if needed
          setTimeout(() => {
            const top = btns[i].getBoundingClientRect().top;
            if (top < 16) window.scrollTo({ top: window.scrollY + top - 96, behavior: reduce.matches ? 'auto' : 'smooth' });
          }, reduce.matches ? 0 : 660);
        }
      };
      sync(0);

      btns.forEach((b, i) => {
        b.addEventListener('click', () => toggle(i, true));
        b.addEventListener('keydown', (e) => {    // WAI-ARIA accordion keyboard pattern
          const n = btns.length;
          const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          btns[to].focus();
        });
      });

      // Cursor-following glow on rows (fine pointers only, one write per frame)
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        let raf = 0, p = null;
        list.addEventListener('pointermove', (e) => {
          const it = e.target.closest('.faq-item');
          if (!it) return;
          p = { it, x: e.clientX, y: e.clientY };
          raf = raf || requestAnimationFrame(() => {
            const r = p.it.getBoundingClientRect();
            p.it.style.setProperty('--mx', (p.x - r.left) + 'px');
            p.it.style.setProperty('--my', (p.y - r.top) + 'px');
            raf = 0;
          });
        }, { passive: true });
      }

      // Entrance choreography + pause decorative motion when off-screen
      const enter = () => {
        if (root.classList.contains('is-in')) return;
        root.classList.add('is-in');
        if (!touched) setTimeout(() => { if (!touched && open === -1) toggle(0, false); }, reduce.matches ? 0 : 1100);
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => es.forEach((e) => {
          root.classList.toggle('is-live', e.isIntersecting);
          if (e.isIntersecting) enter();
        }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }).observe(root);
      } else { root.classList.add('is-live'); enter(); }
    })();

/* ===== Why Choose TMU? section (scoped to #why-choose-tmu / #wc-modal) ===== */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const section = document.getElementById('why-choose-tmu');
  if (!section || !document.getElementById('wc-modal')) return;
  section.classList.add('wc-js');
  const modal = document.getElementById('wc-modal');
  const dialog = modal.querySelector('.wc-dialog');
  const closeBtn = document.getElementById('wc-close');
  const scroller = document.getElementById('wc-scroll');
  const elTitle = document.getElementById('wc-mtitle'), elBody = document.getElementById('wc-body');
  let opener = null, closeTimer = 0, isOpen = false;

  /* ---- entrance when scrolled into view ---- */
  const enter = () => section.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { enter(); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(section);
  } else enter();

  /* ---- hover glow follows the pointer ---- */
  section.querySelectorAll('.wc-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    card.addEventListener('click', (e) => {
      const r = card.getBoundingClientRect();
      if (!RM.matches) {
        const s = Math.max(r.width, r.height) * 2, rp = document.createElement('span');
        rp.className = 'wc-ripple';
        const x = e.clientX ? e.clientX - r.left : r.width / 2, y = e.clientY ? e.clientY - r.top : r.height / 2;
        rp.style.cssText = `width:${s}px;height:${s}px;left:${x - s / 2}px;top:${y - s / 2}px`;
        card.appendChild(rp); setTimeout(() => rp.remove(), 720);
        card.classList.remove('is-pressed'); void card.offsetWidth; card.classList.add('is-pressed');
      }
      openModal(card);
    });
  });

  /* ---- modal ---- */
  function lockScroll() {
    const de = document.documentElement, gap = innerWidth - de.clientWidth;
    de.style.overflow = 'hidden';
    if (gap > 0) document.body.style.paddingRight = gap + 'px';
  }
  function unlockScroll() { document.documentElement.style.overflow = ''; document.body.style.paddingRight = ''; }

  function openModal(card) {
    const id = card.dataset.open, tpl = document.getElementById('wc-c-' + id);
    if (!tpl) return;
    clearTimeout(closeTimer);
    opener = card;
    elTitle.textContent = card.querySelector('.wc-name').textContent;
    elBody.replaceChildren(tpl.content.cloneNode(true));
    [...elBody.children].forEach((c, i) => c.style.setProperty('--k', i));
    elBody.querySelectorAll('.wc-centre').forEach((c, i) => c.style.setProperty('--k', i + 1));
    scroller.scrollTop = 0;
    modal.hidden = false;
    lockScroll();
    isOpen = true;
    void modal.offsetWidth;
    modal.classList.add('is-open');
    setTimeout(() => closeBtn.focus({ preventScroll: true }), RM.matches ? 0 : 120);
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    closeTimer = setTimeout(() => {
      modal.hidden = true; unlockScroll();
      if (opener) opener.focus({ preventScroll: true });
    }, RM.matches ? 0 : 330);
  }

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (!dialog.contains(e.target)) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {            // keep focus inside the dialog
      const f = [...dialog.querySelectorAll('button,[href],[tabindex]:not([tabindex="-1"])')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();