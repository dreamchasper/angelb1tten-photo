// angelb1tten photo sites — interactivity for the static site. No libraries needed.

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- Dissolve between pages (browsers without View Transitions) ---------- */
if (document.documentElement.classList.contains('fade')) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = url.href; }, 250);
  });
  window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));
}

/* ---------- Status bar clock + lock screen clock/date ---------- */
function tick() {
  const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  const h12 = (h % 12) || 12;
  $$('.js-time').forEach((el) => { el.textContent = `${h12}:${m} ${h < 12 ? 'AM' : 'PM'}`; });
  $$('.js-clock').forEach((el) => { el.textContent = `${h12}:${m}`; });
  $$('.js-date').forEach((el) => {
    el.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toLowerCase();
  });
}
tick();
setInterval(tick, 30000);

/* ---------- Home: "sites i've made" slideshow ---------- */
const slidesData = $('#slides-data');
if (slidesData) {
  const sites = JSON.parse(slidesData.textContent);
  const imgs = $$('.slide');
  const link = $('#screen-link');
  let i = 0, timer;
  const show = (n) => {
    i = (n + sites.length) % sites.length;
    const s = sites[i];
    imgs.forEach((img, k) => { img.style.opacity = k === i ? 1 : 0; });
    link.href = s.url;
    link.setAttribute('aria-label', `Open ${s.name} in a new tab`);
    $('#ns-name').textContent = s.name;
    $('#ns-kind').textContent = s.kind;
    const host = $('#ns-host'); host.textContent = s.host; host.href = s.url;
    $('#ns-no').textContent = i + 1;
    $('#ns-progress').style.width = Math.round(((i + 1) / sites.length) * 100) + '%';
  };
  const start = () => { clearInterval(timer); timer = setInterval(() => show(i + 1), 4500); };
  $('[data-action="prev"]')?.addEventListener('click', () => { show(i - 1); start(); });
  $('[data-action="next"]')?.addEventListener('click', () => { show(i + 1); start(); });
  start();
}

/* ---------- Segmented controls (packages "i'm a…", contact switches) ---------- */
const segGroups = new Map();
$$('[data-action="pick"]').forEach((btn) => {
  const group = btn.parentElement;
  if (!segGroups.has(group)) {
    const on = $('[aria-pressed="true"]', group);
    const off = $$('[data-action="pick"]', group).find((b) => b.getAttribute('aria-pressed') !== 'true');
    const look = (b) => b && { background: b.style.background, color: b.style.color, textShadow: b.style.textShadow };
    // groups can start with nothing picked, so keep a default "picked" look
    const ON = { background: 'linear-gradient(#5f8fe0, #2f66c9 50%, #2257bd 50%, #2c63c6)', color: '#fff', textShadow: '0 -1px 0 rgba(0,0,0,0.35)' };
    segGroups.set(group, { on: look(on) || ON, off: look(off) });
  }
  btn.addEventListener('click', () => {
    const { on, off } = segGroups.get(group);
    const all = $$('[data-action="pick"]', group);
    all.forEach((b) => {
      const active = b === btn;
      b.setAttribute('aria-pressed', active);
      Object.assign(b.style, active ? on : off);
    });
    if (group.closest('[aria-label="Who are you?"]') || group.matches('[aria-label="Who are you?"]')) {
      updateWho(all.indexOf(btn));
    }
  });
});

/* ---------- Packages: highlight the best fit ---------- */
const whoData = $('#who-data') && JSON.parse($('#who-data').textContent);
function updateWho(i) {
  if (!whoData || !whoData[i]) return;
  const { text, fit, name } = whoData[i];
  $('#who-text').textContent = text;
  const link = $('#who-fit');
  link.textContent = name;
  link.href = `#${fit}`;
  $('#who-fit-wrap').hidden = false;
  $$('.pkg').forEach((sec) => {
    const mine = sec.dataset.name === fit;
    sec.classList.toggle('is-fit', mine);
    const badge = $('[data-if="p.forYou"]', sec);
    if (badge) badge.hidden = !mine;
  });
}

/* ---------- Process: FAQ (one open at a time) ---------- */
const faqButtons = $$('[data-action="toggle"]');
faqButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const opening = btn.getAttribute('aria-expanded') !== 'true';
    faqButtons.forEach((b) => {
      const open = b === btn && opening;
      b.setAttribute('aria-expanded', open);
      const answer = b.nextElementSibling;
      if (answer && answer.matches('[data-if]')) answer.hidden = !open;
      const chev = $('.faq-chev', b);
      if (chev) chev.style.transform = open ? 'rotate(180deg)' : 'none';
    });
  });
});

/* ---------- Contact: send through FormSubmit ---------- */
// Enquiries are emailed to EMAIL by https://formsubmit.co (free, no account).
// The first submission sends an activation email to this address — click
// "Activate Form" once and every enquiry after that lands in your inbox.
// After activating you get a random-string alias: put it in FORM_ENDPOINT in
// place of the email so the address isn't visible in the code.
const EMAIL = 'angelbitten304@gmail.com';
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;

const sendBtn = $('[data-action="send"]');
if (sendBtn) {
  const groups = [...segGroups.keys()];
  const picked = (n) => (groups[n] ? $('[aria-pressed="true"]', groups[n])?.textContent.trim() : '') || '';
  const setSent = (sent) => {
    $('[data-if="sent"]').hidden = !sent;
    $('[data-if="notSent"]').hidden = sent;
    if (sent) $('[data-if="sent"] [role="status"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // honeypot: a hidden field only bots fill in
  const honey = Object.assign(document.createElement('input'), { type: 'text', name: '_honey', tabIndex: -1, autocomplete: 'off' });
  honey.setAttribute('aria-hidden', 'true');
  honey.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  sendBtn.after(honey);

  const status = Object.assign(document.createElement('p'), { role: 'status' });
  status.style.cssText = 'margin:0;text-align:center;font-size:14px;color:#c41d1d;min-height:1em';
  honey.after(status);

  const label = sendBtn.textContent;
  sendBtn.addEventListener('click', async () => {
    const name = $('#f-name').value.trim();
    const reach = $('#f-reach').value.trim();
    const message = $('#f-message').value.trim();
    status.textContent = '';
    if (!name) { status.textContent = 'please add your name :)'; $('#f-name').focus(); return; }
    if (!reach) { status.textContent = 'please add how i can reach you!'; $('#f-reach').focus(); return; }
    if (!message) { status.textContent = 'tell me a little about your project first!'; $('#f-message').focus(); return; }
    if (honey.value) return;

    const data = {
      Name: name,
      Contact: reach,
      'This is for': picked(0) || 'not picked',
      Package: $('#f-package').value,
      'Needed by': $('#f-date')?.value || 'not set',
      Budget: picked(1) || 'not picked',
      Message: message,
      _subject: `New photo site enquiry from ${name}`,
      _template: 'table'
    };
    if (/^\S+@\S+\.\S+$/.test(reach)) data._replyto = reach;

    sendBtn.disabled = true;
    sendBtn.textContent = 'sending…';
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || res.statusText);
      ['#f-name', '#f-reach', '#f-message'].forEach((s) => { $(s).value = ''; });
      setSent(true);
    } catch (err) {
      console.warn('FormSubmit error:', err);
      const body = Object.entries(data).filter(([k]) => !k.startsWith('_')).map(([k, v]) => `${k}: ${v}`).join('\n');
      const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(data._subject)}&body=${encodeURIComponent(body)}`;
      status.innerHTML = `couldn't send right now :( <a href="${mail}">email me instead</a> or dm <a href="https://x.com/angelb1tten" target="_blank" rel="noopener">@angelb1tten</a> on x`;
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = label;
    }
  });
  $('[data-action="reset"]')?.addEventListener('click', () => { status.textContent = ''; setSent(false); });
}

/* ---------- Contact: preselect the package from ?package=… ---------- */
const pkgSelect = $('#f-package');
if (pkgSelect) {
  const wanted = new URLSearchParams(location.search).get('package');
  const match = wanted && [...pkgSelect.options].find((o) => o.textContent === wanted);
  if (match) pkgSelect.value = match.value;
}
