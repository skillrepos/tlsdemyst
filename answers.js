// AI Demystified for Tech Leaders — the answer boxes on the Lab 1, Lab 2 and security lab pages.
// Answers are kept in this browser only (localStorage), under the same key and names as the All labs page,
// so they show there too and are included when you save or copy all your answers. Nothing is sent anywhere.
const KEY = 'tlsdemyst-answers-v1';
const $ = (id) => document.getElementById(id);

// Lab 2: the seven actions (the same rows and names as on the All labs page)
const ACTIONS = ['Look up the order', 'List the charges on the order', 'Draft a reply', 'Send the reply', 'Refund $20', 'Refund $500', 'Change the customer’s email address'];
if ($('l4rows')) $('l4rows').innerHTML = ACTIONS.map((a, i) => `
  <div class="item"><div class="t">${i + 1}. ${a}</div>
    <div class="checks"><label><input type="checkbox" data-k="l4.list.${i}" data-label="${i + 1}. ${a}: on the server's list"><span>On the list</span></label></div>
    <div class="seg" data-label="${i + 1}. ${a}">
      <label><input type="radio" name="l4.act.${i}" value="Alone"><span>Alone</span></label>
      <label><input type="radio" name="l4.act.${i}" value="Person approves"><span>Person</span></label>
      <label><input type="radio" name="l4.act.${i}" value="Never"><span>Never</span></label>
    </div>
  </div>`).join('');

const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
let store = load();
const fields = () => [...document.querySelectorAll('.ans [data-k]')];
const radios = () => [...document.querySelectorAll('.ans input[type=radio]')];
function say(msg) { const s = $('ansStatus'); if (s) s.textContent = msg; }
function persist() {
  // read again first: the All labs page may have saved other answers in another tab
  const fresh = load();
  for (const f of fields()) fresh[f.dataset.k] = store[f.dataset.k];
  for (const r of radios()) if (store[r.name] !== undefined) fresh[r.name] = store[r.name];
  store = fresh;
  try { localStorage.setItem(KEY, JSON.stringify(store)); say('Saved on this device.'); }
  catch { say('This browser is not saving answers (private mode?). Use “Copy my answers from this lab” before you close the page.'); }
}
function restore() {
  for (const f of fields()) { const v = store[f.dataset.k]; if (f.type === 'checkbox') f.checked = !!v; else f.value = v == null ? '' : v; }
  for (const r of radios()) r.checked = store[r.name] === r.value;
}
document.addEventListener('input', (e) => {
  const f = e.target; if (!f.closest || !f.closest('.ans')) return;
  if (f.dataset.k) store[f.dataset.k] = f.type === 'checkbox' ? f.checked : f.value;
  else if (f.type === 'radio') store[f.name] = f.value;
  else return;
  persist();
});
window.addEventListener('storage', (e) => { if (e.key === KEY) { store = load(); restore(); } });

function answersText() {
  const lines = [], seen = new Set();
  for (const el of document.querySelectorAll('.ans [data-k], .ans .seg[data-label], .ans .checks[data-label]')) {
    if (el.dataset.k) {
      if (el.type === 'checkbox') { if (el.checked) lines.push(el.dataset.label + ': yes'); }
      else if (String(el.value).trim()) lines.push(el.dataset.label + ': ' + String(el.value).trim());
    } else {
      const r = el.querySelector('input[type=radio]:checked');
      if (r && !seen.has(r.name)) { seen.add(r.name); lines.push(el.dataset.label + ': ' + r.value); }
    }
  }
  return lines.length ? ['AI Demystified for Tech Leaders — ' + document.body.dataset.lab, ...lines.map((l) => '  ' + l)].join('\n') : '';
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act="copylab"]'); if (!b) return;
  const text = answersText();
  if (!text) { say('There are no answers to copy yet.'); return; }
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove(); }
  say(ok ? 'Copied. Paste it into an email or note to yourself.' : 'Could not copy. Use the All labs page to save or copy your answers.');
});
restore();
