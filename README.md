# blackout

**Paste it. Black it out. Then ask the AI.**

▶ **[Watch the 30-second video](https://youtube.com/shorts/tPbr0MlqWVI)**

![blackout replacing passwords and emails in a log with labels](site/preview.png)

**[Open blackout in your browser](https://lxap-dev.github.io/blackout/)**, nothing to install.

1. Paste a log, a config file or an email.
2. Copy the safe version. `mia@example.com` is now `[EMAIL_1]`, everywhere the same.
3. Paste the answer of the AI. Your real values come back.

## What it hides

Private keys, API keys and tokens (OpenAI, Anthropic, GitHub, GitLab, AWS, Google, Stripe, Slack, npm, Hugging Face, JWT), passwords in links, values of settings such as `password=` or `api_key:`, email addresses, IP and MAC addresses, IBANs and card numbers (only if the check digits are right), and your user name in file paths. You can add your own words, such as a company or project name.

## What it cannot do

- It knows patterns, not meaning. Names, street addresses and phone numbers in normal text stay unless you add them as words. **Read the result before you share it.**
- Your values are only kept while the page is open. After a reload the labels cannot be turned back.

## Your text stays with you

The page has a rule that forbids it to open any connection (`connect-src 'none'`, see [index.html](site/index.html)). Your browser enforces it.

## Run it yourself

There is no build step and there are no dependencies. Serve the `site` folder with any web server, for example:

```sh
npx http-server site
```

Tests: `npm test` (Node.js 22 or newer).

[MIT](LICENSE) · made by [Lxap](https://github.com/lxap-dev)
