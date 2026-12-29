// Cloudflare Turnstile checks that the free invoice form is not used by a robot before it translates.
// PASTE THE SITE KEY HERE. It is public and the same on debitcredit.fi and vaavo.fi; the secret never comes here.
// Empty: the live site runs without the check and never loads anything from Cloudflare.
export const TURNSTILE_SITE_KEY = '0x4AAAAAAHHnE8l-eXRFG_5W';

// Cloudflare's own key for trying the check out. It lets everybody through.
const TEST_KEY = '1x00000000000000000000AA';

/** The live site gets the real key or none; previews and this computer always get the test key. */
export function turnstileKey(live: boolean, siteKey: string = TURNSTILE_SITE_KEY): string {
  // Real site keys start with 0x and have 24 characters. Test keys start with 1x, 2x or 3x; the secret is longer.
  if (siteKey && !/^0x[\w-]{18,26}$/.test(siteKey)) {
    throw new Error('Free invoice: TURNSTILE_SITE_KEY is not a real Cloudflare site key. Test keys and the secret must not go out.');
  }
  return live ? siteKey : TEST_KEY;
}
