import { blackout, restore } from './core.js';

const $ = (id) => document.getElementById(id);
let result = blackout(''), timer;

const EXAMPLE = `Hi, the deploy fails since this morning. Can you help?

DATABASE_URL=postgres://admin:Tr0ub4dor@db.example.com:5432/shop
API_KEY="d41d8cd98f00b204e9800998ecf8427e"

ERROR login failed for mia.berger@example.com from 203.0.113.42
    at connect (C:\\Users\\mia.berger\\shop\\src\\db.js:14:9)
ERROR retry for mia.berger@example.com from 203.0.113.42`;

function mark(target, parts) {
  target.replaceChildren(...parts.map((p) => {
    if (!p.hidden) return p.text;
    const m = document.createElement('mark');
    m.textContent = p.text; if (p.name) m.title = p.name;
    return m;
  }));
}

function answer() {
  const text = $('answer').value;
  const parts = text.split(/(\[[A-Z]+_\d+\])/).filter(Boolean).map((t) => result.labels.has(t) ? { text: result.labels.get(t), hidden: true } : { text: t });
  mark($('restored'), parts);
  $('copy-back').disabled = !text;
}

function update() {
  result = blackout($('input').value, $('words').value.split(','));
  mark($('output'), result.parts);
  $('copy').disabled = !result.text;
  const names = new Map();
  for (const p of result.parts) if (p.hidden) names.set(p.name, (names.get(p.name) ?? 0) + 1);
  $('status').textContent = !result.text ? '' : result.count ? `Hidden: ${[...names].map(([n, c]) => `${n} (${c})`).join(', ')}` : 'Nothing found. Check the text yourself before you share it.';
  answer();
}

async function copy(button, text) {
  const label = button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Select the text and copy it'; }
  setTimeout(() => { button.textContent = label; }, 1500);
}

for (const id of ['input', 'words']) $(id).oninput = () => { clearTimeout(timer); timer = setTimeout(update, $('input').value.length > 2e5 ? 400 : 60); };
$('answer').oninput = answer;
$('example').onclick = () => { $('input').value = EXAMPLE; update(); };
$('copy').onclick = () => { clearTimeout(timer); update(); copy($('copy'), result.text); };
$('copy-back').onclick = () => copy($('copy-back'), restore($('answer').value, result.labels));
update();
