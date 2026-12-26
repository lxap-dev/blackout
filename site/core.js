const luhn = (s) => {
  let sum = 0;
  [...s.replace(/\D/g, '')].reverse().forEach((c, i) => { const d = Number(c) * (i % 2 ? 2 : 1); sum += d > 9 ? d - 9 : d; });
  return sum % 10 === 0;
};

const iban = (s) => {
  const v = s.replace(/\s/g, '').toUpperCase();
  const digits = (v.slice(4) + v.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55);
  let rest = 0;
  for (const c of digits) rest = (rest * 10 + Number(c)) % 97;
  return rest === 1;
};

const publicIp = (s) => s.split('.').every((n) => Number(n) < 256) && !/^(127\.|0\.0\.0\.0$|255\.)/.test(s);
const realValue = (s) => !/^(true|false|null|undefined|none|\*+|x+|<.*>|\$\{?.*|process\.env.*|\[.*)$/i.test(s);

// Order matters: the first rule that claims a piece of text wins. `group` marks the part to hide.
export const RULES = [
  { id: 'KEY', name: 'Private keys', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g },
  { id: 'TOKEN', name: 'API keys and tokens', re: /\b(?:sk-[\w-]{20,}|(?:sk|rk|pk)_(?:live|test)_\w{16,}|gh[pousr]_\w{30,}|github_pat_\w{30,}|glpat-[\w-]{20,}|npm_\w{30,}|xox[abeoprs]-[\w-]{10,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[\w-]{35}|hf_\w{30,}|eyJ[\w-]{8,}\.eyJ[\w-]{8,}\.[\w-]*)/g },
  { id: 'PASSWORD', name: 'Passwords in links', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]*:([^\s/@]+)@/gi, group: 1 },
  { id: 'TOKEN', name: 'Bearer tokens', re: /\b(?:bearer|basic)\s+([\w.~+/=-]{12,})/gi, group: 1 },
  { id: 'SECRET', name: 'Secrets in settings', re: /(?:password|passwd|pwd|passwort|secret|token|api[_-]?key|access[_-]?key|private[_-]?key|credentials?)["']?\s*(?:=>|[:=])\s*(?:"([^"\n]+)"|'([^'\n]+)'|([^\s"',;]+))/gi, group: [1, 2, 3], check: realValue },
  { id: 'IBAN', name: 'Bank accounts', re: /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?\b/g, check: iban },
  { id: 'CARD', name: 'Card numbers', re: /\b\d(?:[ -]?\d){12,18}\b/g, check: luhn },
  { id: 'EMAIL', name: 'Email addresses', re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi },
  { id: 'MAC', name: 'Device addresses', re: /\b(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b/gi },
  { id: 'IP', name: 'IP addresses', re: /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g, check: publicIp },
  { id: 'IP', name: 'IPv6 addresses', re: /(?<![\w:])(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}(?![\w:])|(?<![\w:])(?:[0-9a-f]{1,4}:){2,6}(?::[0-9a-f]{1,4}){1,5}(?![\w:])/gi },
  { id: 'USER', name: 'Your name in file paths', re: /(?:[a-z]:[\\/]+users[\\/]+|\/home\/|\/Users\/)([^\\/\s:"'<>|]+)/gi, group: 1, check: (s) => !/^(public|default|shared|runner)$/i.test(s) },
];

/** Replaces private values with labels such as [EMAIL_1]. The same value always gets the same label. */
export function blackout(text, words = []) {
  const own = words.map((w) => w.trim()).filter((w) => w.length > 1);
  const rules = own.length
    ? [{ id: 'WORD', name: 'Your own words', re: new RegExp(own.sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi') }, ...RULES]
    : RULES;
  const spans = [], taken = new Uint8Array(text.length);
  for (const rule of rules) {
    for (const m of text.matchAll(rule.re)) {
      const value = rule.group ? [rule.group].flat().map((g) => m[g]).find(Boolean) : m[0];
      if (!value || (rule.check && !rule.check(value))) continue;
      const start = m.index + (rule.group ? m[0].lastIndexOf(value) : 0);
      const end = start + value.length;
      if (taken.subarray(start, end).includes(1)) continue;
      taken.fill(1, start, end);
      spans.push({ start, end, value, id: rule.id, name: rule.name });
    }
  }
  spans.sort((a, b) => a.start - b.start);

  const labels = new Map(), next = {}, parts = [];
  let at = 0;
  for (const s of spans) {
    if (!labels.has(s.value)) {
      // A label that is already in the text would be restored to the wrong value later.
      do next[s.id] = (next[s.id] ?? 0) + 1; while (text.includes(`[${s.id}_${next[s.id]}]`));
      labels.set(s.value, `[${s.id}_${next[s.id]}]`);
    }
    parts.push({ text: text.slice(at, s.start) }, { text: labels.get(s.value), name: s.name, hidden: true });
    at = s.end;
  }
  parts.push({ text: text.slice(at) });
  return { text: parts.map((p) => p.text).join(''), parts: parts.filter((p) => p.text), labels: new Map([...labels].map(([v, l]) => [l, v])), count: spans.length };
}

/** Puts the original values back, for example into the answer of an AI. */
export const restore = (text, labels) => text.replace(/\[[A-Z]+_\d+\]/g, (l) => labels.get(l) ?? l);
