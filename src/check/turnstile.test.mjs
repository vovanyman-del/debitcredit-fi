import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { turnstileKey } from '../free-invoice/turnstile.ts'

const real = '0x4AAAAAAAabcdefghijklmn'

test('The live site gets only a real site key, or none', () => {
  assert.equal(turnstileKey(true, ''), '')
  assert.equal(turnstileKey(true, real), real)
  for (const wrong of ['1x00000000000000000000AA', '2x00000000000000000000AB', '3x00000000000000000000FF', real + 'secretsecret', ' ' + real]) {
    assert.throws(() => turnstileKey(true, wrong), /TURNSTILE_SITE_KEY/)
  }
  assert.doesNotThrow(() => turnstileKey(true))
})

test('A preview tries the check with the test key', () => {
  assert.equal(turnstileKey(false, ''), '1x00000000000000000000AA')
  assert.equal(turnstileKey(false, real), '1x00000000000000000000AA')
})

test('The security policy lets the check load, and nothing more', () => {
  const policy = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8')).headers.flatMap(({ headers }) => headers).find(({ key }) => key === 'Content-Security-Policy').value
  const rules = Object.fromEntries(policy.split('; ').map(rule => [rule.split(' ')[0], rule.split(' ').slice(1)]))
  assert.deepEqual(rules['frame-src'], ['https://challenges.cloudflare.com'])
  assert.deepEqual(rules['script-src'], ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://challenges.cloudflare.com'])
  assert.ok(!rules['connect-src'].some(source => source.includes('cloudflare')))
})
