# AES Encrypt / Decrypt: Ten-Judge Audit

Date: 2026-11-27. Status: audited; blockers and majors fixed, Node mirror audit and production-Chrome e2e added. Ten judge roles (end user, domain expert, technical architect, code reviewer, functional tester, business analyst, content/SEO, security/privacy, accessibility, performance/reliability) ran in one read-only pass against the shipped component, registry, content, SEO table, guides and routes. No sub-agents were used.

## Verdict

Five major issues were fixed: a crafted envelope could set an arbitrarily large PBKDF2 iteration count and freeze the tab; the landing copy made security and compatibility claims the tool cannot support; the PBKDF2 default was below current guidance; there was no input cap; and the decrypt-mode slider implied a setting that decryption ignores. The a11y wiring, UTF-8 byte counts, specific envelope errors and Clear/Use-as-input were also fixed. The remaining items are accepted residuals (no dedicated guide, text-only scope, no passphrase strength meter, strict envelope format).

## The judges' consensus

| Expert | Main findings |
| --- | --- |
| End user | Clear flow; decrypt mode was misleading because the slider did nothing and the footnote implied it did. Fixed with a mode-aware panel, "Use as input", and Clear. |
| Domain expert | AES-256-GCM + PBKDF2-HMAC-SHA256 + 16-byte salt + 12-byte IV is correct; Node↔browser interop verified both ways. Default 150,000 was below current OWASP guidance; raised to 600,000. |
| Technical architect | Envelope is versioned and self-describing; no race after disabling inputs while busy; validation is centralized in `readEnvelope`. |
| Code reviewer | Component-local helpers are small and typed; `Uint8Array<ArrayBuffer>` keeps WebCrypto calls type-safe; no dead code or unsafe casts after validation. |
| Functional tester | Round-trip, empty plaintext, 100 KB plaintext, wrong passphrase, tampered ciphertext, tampered tag, invalid JSON, wrong version, bad Base64, bad salt/IV, short ciphertext and absurd iterations all behave. |
| Business analyst | Free, no account, local-only; the value proposition is honest after removing "military-grade"/"quantum"/"TOP SECRET" overclaims. |
| Content/SEO | Unsupported "aes gcm cbc" keyword removed; custom envelope format disclosed; 5 howTo steps and 5 FAQs now match the implementation. |
| Security/privacy | No uploads, no network calls with input, no `Math.random`, fresh salt/IV per encryption, GCM authentication, passphrase never persisted. Iteration DoS closed. |
| Accessibility | Labels are associated, mode buttons expose `aria-pressed`, input/output have names, success/error are live regions, small print is slate-500, mode targets are 44px. |
| Performance/reliability | 2,000,000-character cap, iteration bound checked before key derivation, Web Crypto availability guard, no cancellation needed for text-sized inputs. |

## Numbered findings

| # | Severity | Finding | Evidence | Status |
| --- | --- | --- | --- | --- |
| 1 | Major (security/reliability) | Decrypt trusted `env.iter`; a crafted envelope with `1e12` iterations would run PBKDF2 for an unbounded time and freeze the tab. | Pre-fix `AesEncryption.tsx:94` used `env.iter ?? 150000` with no validation. Fixed at `src/features/aes-encryption/AesEncryption.tsx:78-82`: integer + 10,000–1,000,000 range check before `deriveKey`. | VERIFIED fixed |
| 2 | Major (content/honesty) | Copy claimed "military-grade security", "quantum-resistant", "NSA TOP SECRET", "safe from computational attacks", "compatible with other AES-GCM implementations", and metadata "in the ciphertext". None is supportable for a passphrase-based browser tool; the envelope is a custom JSON wrapper. | Pre-fix `src/lib/tool-content.ts:2361-2413`, `src/lib/tools.ts:955-956`. Rewritten at `src/lib/tool-content.ts:2362-2413`, `src/lib/tools.ts:955-956`, `src/lib/seo.ts:168`. | VERIFIED fixed |
| 3 | Major (security) | PBKDF2 default was 150,000, below current OWASP guidance (600,000) for PBKDF2-HMAC-SHA256. | Pre-fix `AesEncryption.tsx:47`. Now `src/features/aes-encryption/AesEncryption.tsx:10,109`; old envelopes still decrypt because the count is stored in the envelope. | VERIFIED fixed |
| 4 | Major (performance/reliability) | No input cap; a multi-megabyte paste could block the tab and produce a huge envelope. | Added `MAX_INPUT_CHARS = 2_000_000` at `AesEncryption.tsx:7` and checks in both actions at `AesEncryption.tsx:126-130,168-172`; disclosed in the counter and footnote at `AesEncryption.tsx:255-257,351-355`. | VERIFIED fixed |
| 5 | Major (UX/honesty) | The iteration slider stayed active in decrypt mode, but decryption uses the envelope's count. The footnote said "(and iterations)", implying the user had to match it. | Pre-fix `AesEncryption.tsx:138-148,170`. Slider is now encrypt-only at `AesEncryption.tsx:281-310`; decrypt mode says "Read from the envelope" and the footnote no longer implies a setting (`AesEncryption.tsx:351-355`). | VERIFIED fixed |
| 6 | Minor (correctness/honesty) | Encrypt status used `text.length` (UTF-16 code units), so an emoji counted as 2 bytes instead of 4 UTF-8 bytes. | Pre-fix `AesEncryption.tsx:75`. Now `AesEncryption.tsx:141,154` uses `plaintext.byteLength`; e2e asserts "Encrypted 19 B → 35 B" for "Secret message 🔐". | VERIFIED fixed |
| 7 | Minor (error handling) | Every decrypt failure collapsed to "wrong passphrase or corrupted data", including invalid JSON, wrong version, bad Base64, bad salt/IV and a missing passphrase. | `readEnvelope` now throws specific `EnvelopeError` messages at `AesEncryption.tsx:61-99`; the catch at `AesEncryption.tsx:194-195` preserves them. Empty passphrase is named at `AesEncryption.tsx:163-166`. | VERIFIED fixed |
| 8 | Minor (accessibility) | Passphrase and range labels were not associated; input/output had no accessible names; mode buttons had no `aria-pressed`; success/error had no roles; the footnote used slate-400; mode targets were under 44px. | Fixed at `AesEncryption.tsx:115-118,229-244,252,262-307,314-328,336,341-350,351-355`. E2E checks labels, roles, 44px targets, focus ring and slate-500. | VERIFIED fixed |
| 9 | Minor (UX/privacy) | No Clear, no way to move a result into the input, and stale output/messages survived mode switches; a shared device could keep the passphrase. | Added `switchMode`, `useOutputAsInput` and `clear` at `AesEncryption.tsx:201-223,318-323`. | VERIFIED fixed |
| 10 | Minor (SEO) | Keyword `"aes gcm cbc"` advertised CBC, which the tool does not implement. | Pre-fix `src/lib/seo.ts:168`. Replaced with `"aes gcm encryption"` and `"aes encryption without uploading"`. | VERIFIED fixed |
| 11 | Minor (SEO opportunity) | No dedicated guide; `GUIDES` has no entry with `toolSlug: "aes-encryption"`. | `src/lib/guides.ts:2366`; the `/tools` page already carries a long description, 5 steps and 5 FAQs. | Accepted residual (INFERRED opportunity) |
| 12 | Minor (compatibility) | The envelope is a custom JSON format, not a drop-in AES-GCM interchange format. | Pre-fix copy said the opposite. Now `src/lib/tool-content.ts:2403-2404` states the primitives are standard but the envelope is this tool's own and not a drop-in for OpenSSL. | VERIFIED fixed |
| 13 | Minor (content) | Features omitted the random salt and the plaintext exclusion; the howTo said "paste the ciphertext" when the tool expects the full JSON envelope. | Rewritten at `src/lib/tool-content.ts:2363-2391`. | VERIFIED fixed |
| 14 | Minor (privacy) | Password input had no autofill opt-out. | `autoComplete="new-password"` at `AesEncryption.tsx:271`. | VERIFIED fixed |
| 15 | Minor (security UX) | No passphrase strength meter; a weak passphrase is the real attack surface. | The hint at `AesEncryption.tsx:277-279` and FAQ at `src/lib/tool-content.ts:2395-2397` now say the passphrase is the weak point and there is no recovery. | Accepted residual (INFERRED) |
| 16 | Minor (scope) | The tool encrypts text only, not files. | Disclosed at `src/lib/tool-content.ts:2374`. | VERIFIED fixed |

## What works (VERIFIED)

- AES-256-GCM with PBKDF2-HMAC-SHA256, a fresh 16-byte salt and 12-byte IV per encryption. Node's `pbkdf2Sync` key matches WebCrypto's derived key byte for byte; a browser envelope decrypts with node:crypto and a node:crypto envelope decrypts through the real UI.
- GCM authentication rejects wrong passphrases, tampered ciphertext and tampered tags. Empty plaintext produces the expected 16-byte tag and round-trips.
- Repeated encryptions of the same text with the same passphrase produce different salt, IV and ciphertext.
- Envelope validation names invalid JSON, non-object JSON, unsupported versions, missing fields, non-integer/out-of-range iterations, invalid Base64, wrong salt/IV lengths and short ciphertext.
- 2,000,000-character cap, 10,000–1,000,000 iteration range, Web Crypto availability guard, and a busy state that disables the controls while work is in flight.
- The browser sends nothing: no off-origin requests, no non-GET requests, and no plaintext or passphrase in any request URL or body.
- Copy is exact: the envelope and the decrypted text both match the clipboard byte for byte. Clear resets input, passphrase and output.
- Accessibility: associated labels and hints, named input/output, `aria-pressed` mode buttons, `role="status"` success, `role="alert"` errors, 44px mode targets, visible focus ring, slate-500 small print, and no 375px overflow.
- Registry, SEO, routes and guides are consistent: one registry entry, a ToolMount mapping, a self-contained content entry, reciprocal related links, a canonical `/tools/aes-encryption` URL, a sitemap entry, and no dangling guide tool slug.

## Top-5 fixes

1. Validate `env.iter` as an integer in 10,000–1,000,000 before any key derivation, closing the crafted-envelope DoS (`AesEncryption.tsx:78-82`).
2. Replace the security and compatibility overclaims with honest AES-256-GCM/PBKDF2 copy and disclose that the JSON envelope is this tool's own format (`tool-content.ts:2362-2413`, `tools.ts:955-956`, `seo.ts:168`).
3. Raise the default PBKDF2 iteration count to 600,000 while keeping old envelopes decryptable (`AesEncryption.tsx:10,109`).
4. Add and disclose a 2,000,000-character input cap (`AesEncryption.tsx:7,126-130,168-172,255-257,351-355`).
5. Remove the decrypt-mode slider and the "(and iterations)" footnote so the envelope is the only source of truth (`AesEncryption.tsx:281-310,351-355`).

## Verification evidence

- `node audit/check-aes-encryption.mjs`: **118 passed, 0 failed**. Includes PBKDF2 key equality, node:crypto↔WebCrypto interop both directions, GCM tamper/wrong-key failures, empty/100 KB round-trips, all envelope rejection cases, cap and source assertions, copy truthfulness, a11y wiring and registry/SEO/guide integrity.
- `node e2e/aes-encryption-browser.mjs` against the production build on port 3801: **107 passed, 0 failed**, run **twice** on the same build.
- Regressions against the same build, each run **twice**: JWT Decoder 41/41, SQL Formatter 143/143, XML Formatter 270/270, QR Code Generator 112/112, CSV to JSON 195/195, JSON to TypeScript 150/150. Zero failures.
- `npx tsc --noEmit` clean; `npx eslint` clean on the changed files; `npm run build` green with 314 static pages (Next 16.3.4).
- The server was stopped after the harnesses; no server was left running.

## Residuals (accepted, disclosed)

1. No dedicated guide for this tool; the `/tools` page already carries the full description, steps and FAQ. Adding a guide is an SEO opportunity, not a correctness gap.
2. Text-only scope; file encryption is explicitly out of scope and now stated in the howTo.
3. No passphrase strength meter. The copy warns that the passphrase is the weak point and that there is no recovery; a meter would be a feature addition.
4. The envelope format is strict (version 1, 16-byte salt, 12-byte IV, 10,000–1,000,000 iterations). Foreign envelopes outside that spec are rejected deliberately; the range and field meanings are disclosed.
5. No formal third-party cryptographic audit. The node:crypto/WebCrypto cross-checks and GCM negative tests are strong evidence but not a certification.
6. Automated a11y checks cover labels, roles, names, target size and contrast; manual screen-reader testing was not performed.

## Files changed

- `src/features/aes-encryption/AesEncryption.tsx`
- `src/lib/tool-content.ts`
- `src/lib/tools.ts`
- `src/lib/seo.ts`
- `audit/check-aes-encryption.mjs` (new)
- `e2e/aes-encryption-browser.mjs` (new)
- `audit/reports/aes-encryption.md` (new)
- `PLAN.md`

No changes were made to `case-converter`, `pdf-to-word`, or `audit/patches/`.
