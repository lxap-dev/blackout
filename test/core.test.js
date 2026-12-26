import assert from 'node:assert/strict';
import test from 'node:test';
import { blackout, restore } from '../site/core.js';

const hidden = (s, words) => [...blackout(s, words).labels.values()];
// Built from pieces so that secret scanners do not mistake the test values for real keys.
const fake = { github: 'gh' + 'p_' + 'a1B2'.repeat(9), openai: 's' + 'k-' + 'proj-' + 'x9Y8'.repeat(6), aws: 'AK' + 'IA' + 'ABCDEFGH12345678', stripe: 'sk_' + 'live_' + 'q'.repeat(24) };

test('hides known token formats', () => {
  for (const token of Object.values(fake)) assert.deepEqual(hidden(`use ${token} now`), [token]);
});
test('hides the value of a setting, not its name', () => {
  assert.equal(blackout('DB_PASSWORD="hunter two"').text, 'DB_PASSWORD="[SECRET_1]"');
  assert.equal(blackout("apiKey: 'abc'").text, "apiKey: '[SECRET_1]'");
  assert.equal(blackout('password=password').text, 'password=[SECRET_1]');
});
test('leaves placeholders and empty values alone', () => {
  for (const s of ['password: null', 'token=${TOKEN}', 'secret: process.env.SECRET', 'password=****']) assert.equal(blackout(s).count, 0, s);
});
test('hides a password in a link', () => assert.equal(blackout('postgres://app:s3cret@db.local/x').text, 'postgres://app:[PASSWORD_1]@db.local/x'));
test('hides a whole private key, also a cut-off one', () => {
  assert.equal(blackout('a\n-----BEGIN RSA PRIVATE KEY-----\nabc\n-----END RSA PRIVATE KEY-----\nb').text, 'a\n[KEY_1]\nb');
  assert.equal(blackout('-----BEGIN PRIVATE KEY-----\nabc').text, '[KEY_1]');
});
test('checks bank and card numbers by their check digits', () => {
  assert.deepEqual(hidden('DE89 3704 0044 0532 0130 00'), ['DE89 3704 0044 0532 0130 00']);
  assert.equal(blackout('DE88 3704 0044 0532 0130 00').text.includes('IBAN'), false);
  assert.deepEqual(hidden('card 4111 1111 1111 1111'), ['4111 1111 1111 1111']);
  assert.equal(blackout('order 4111 1111 1111 1112').count, 0);
});
test('hides addresses, but not localhost, versions or times', () => {
  assert.deepEqual(hidden('from 203.0.113.9 and 2001:db8::ff00:42:8329, mail jo@example.org'), ['203.0.113.9', '2001:db8::ff00:42:8329', 'jo@example.org']);
  assert.equal(blackout('127.0.0.1 v1.2.3 12:30:45 999.1.1.1 std::string').count, 0);
});
test('hides the user name in paths', () => {
  assert.equal(blackout('C:\\Users\\Mia\\app and /home/mia/app').text, 'C:\\Users\\[USER_1]\\app and /home/[USER_2]/app');
});
test('same value, same label, and own words', () => {
  assert.equal(blackout('a@b.de c@d.de a@b.de').text, '[EMAIL_1] [EMAIL_2] [EMAIL_1]');
  assert.equal(blackout('Project Falcon', ['falcon']).text, 'Project [WORD_1]');
});
test('restore gives back the original text', () => {
  const text = 'mail a@b.de, token=abc123, already here: [EMAIL_1]';
  const r = blackout(text);
  assert.equal(restore(r.text, r.labels), text);
  assert.equal(restore('unknown [EMAIL_99]', r.labels), 'unknown [EMAIL_99]');
});
test('stays fast on a large log', () => {
  const log = 'GET /a?x=1 200 from 203.0.113.9 aaaaaaaaaaaaaaaaaaaaaaaa::::: 1111 1111\n'.repeat(5000);
  const t = performance.now(); blackout(log);
  assert.ok(performance.now() - t < 3000, `${performance.now() - t} ms`);
});
