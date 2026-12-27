export const PAGES = [
  {
    slug: 'remove-personal-data-before-chatgpt',
    title: 'Remove personal data from text before you paste it into ChatGPT',
    description: 'Replace emails, card numbers, bank accounts and names with labels before you ask ChatGPT, Claude or Gemini, then put them back into the answer.',
    h1: 'Ask the AI. Keep the names out.',
    lead: 'Paste an email or a letter. Private details become labels like [EMAIL_1], and you get them back in the answer.',
    swap: [['placeholder="Paste a log, a config file or an email"', 'placeholder="Paste an email, a letter or a chat"']],
    body: `
<h2>Type the names yourself</h2>
<p><b>This is the important part.</b> blackout finds things with a fixed shape. It does not know that “Mia Berger” is a person. Write names, streets and companies into “Also hide these words”, with commas between them.</p>
<table>
<thead><tr><th>Found by itself</th><th>You have to add it</th></tr></thead>
<tbody>
<tr><td>Email addresses</td><td>Names of people and companies</td></tr>
<tr><td>Bank accounts (IBAN) and card numbers</td><td>Street addresses</td></tr>
<tr><td>Passwords and keys such as <code>password: …</code></td><td>Phone numbers and birthdays</td></tr>
<tr><td>IP addresses</td><td>Customer and case numbers</td></tr>
</tbody>
</table>
<h2>Will the AI still understand it?</h2>
<p>Usually yes. The same value always gets the same label, so the AI can see that [EMAIL_1] appears twice. If it changes the labels, add this to your question: “Keep labels in square brackets exactly as they are.”</p>
<h2>A label is not always enough</h2>
<p>A story can point to a person even without the name. For health, legal or work data, check first whether you may use an AI for it at all.</p>`,
  },
  {
    slug: 'remove-passwords-from-logs',
    title: 'Remove passwords, tokens and IP addresses from logs',
    description: 'Paste a log or config file and get a version you can share in an issue, a forum or an AI chat. Finds keys, tokens, IPs and user names.',
    h1: 'Clean the log before you share it.',
    lead: 'For bug reports, forums and AI chats. Paste a log or a config file, read the result, copy it.',
    swap: [['placeholder="Paste a log, a config file or an email"', 'placeholder="Paste a log or a config file"']],
    body: `
<h2>What it looks for</h2>
<table>
<thead><tr><th>In your log</th><th>What you share</th></tr></thead>
<tbody>
<tr><td><code>postgres://admin:Tr0ub4dor@db:5432/shop</code></td><td><code>postgres://admin:[PASSWORD_1]@db:5432/shop</code></td></tr>
<tr><td><code>API_KEY="d41d8cd98f00b204"</code></td><td><code>API_KEY="[SECRET_1]"</code></td></tr>
<tr><td><code>login failed from 203.0.113.42</code></td><td><code>login failed from [IP_1]</code></td></tr>
<tr><td><code>/home/mia/shop/db.js:14</code></td><td><code>/home/[USER_1]/shop/db.js:14</code></td></tr>
</tbody>
</table>
<p>It also knows tokens from OpenAI, Anthropic, GitHub, GitLab, AWS, Google, Stripe, Slack, npm and Hugging Face, JWTs and private keys.</p>
<h2>The log stays useful</h2>
<p>The same value gets the same label everywhere. Whoever helps you can still see that all failed logins came from [IP_1].</p>
<h2>What it misses</h2>
<p>Secrets without a hint next to them, such as a bare random string, and names of servers or projects. Add those under “Also hide these words”, and read the result before you share it.</p>
<h2>Already posted a password?</h2>
<p>Change it now. Deleting the post is not enough, because copies may exist.</p>`,
  },
];
