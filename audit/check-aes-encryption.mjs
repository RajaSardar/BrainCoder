/**
 * Node mirror audit for AES Encrypt / Decrypt. No browser, no DOM.
 *
 * The component is a client component, so this file does two things:
 *
 *   1. It reads the shipped source and asserts the cryptographic parameters,
 *      envelope rules, caps, a11y wiring and copy against the component that
 *      actually runs in the tab.
 *   2. It mirrors the shipped envelope rules in Node and cross-checks the
 *      primitives against node:crypto and Node's WebCrypto implementation:
 *      PBKDF2-HMAC-SHA256 keys must match byte for byte, a node:crypto
 *      AES-256-GCM ciphertext must decrypt through WebCrypto, and a WebCrypto
 *      ciphertext must decrypt through node:crypto. That is the interop proof
 *      the browser harness repeats through the real UI.
 *
 *   node audit/check-aes-encryption.mjs
 */
import {
  createCipheriv,
  createDecipheriv,
  pbkdf2Sync,
  randomBytes,
  webcrypto,
} from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const SRC = "src/features/aes-encryption/AesEncryption.tsx";
const OUT = "audit/.aes-encryption-mirror";

const COMPONENT = readFileSync(SRC, "utf8");
const TOOLS_SRC = readFileSync("src/lib/tools.ts", "utf8");
const SEO_SRC = readFileSync("src/lib/seo.ts", "utf8");
const MOUNT_SRC = readFileSync("src/components/ToolMount.tsx", "utf8");
const SITEMAP_SRC = readFileSync("src/app/sitemap.ts", "utf8");

let pass = 0;
let fail = 0;

function check(name, cond, extra = "") {
  if (cond === true) pass++;
  else {
    fail++;
    console.log(`FAIL: ${name}${extra ? " — " + extra : ""}`);
  }
}
function section(title) {
  console.log(`\n${title}`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

function loadTs(file, name) {
  writeFileSync(
    `${OUT}/${name}.cjs`,
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
      fileName: `${name}.ts`,
    }).outputText
  );
  return require(`${process.cwd()}/${OUT}/${name}.cjs`);
}

const CONTENT = loadTs("src/lib/tool-content.ts", "repo-content").TOOL_CONTENT["aes-encryption"];
const GUIDES = loadTs("src/lib/guides.ts", "repo-guides").GUIDES;

const REGISTRY_SLUGS = [...TOOLS_SRC.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
const AES_BLOCK =
  TOOLS_SRC.match(/slug: "aes-encryption",[\s\S]*?\n  \},/)?.[0] ?? "";
const SEO_ROW =
  SEO_SRC.match(/"aes-encryption": \[(.*?)\],/s)?.[1] ?? "";

function shippedNumber(name) {
  const m = COMPONENT.match(new RegExp(`export const ${name} = ([0-9_]+);`));
  return m ? Number(m[1].replace(/_/g, "")) : NaN;
}
const MAX_INPUT_CHARS = shippedNumber("MAX_INPUT_CHARS");
const MIN_ITERATIONS = shippedNumber("MIN_ITERATIONS");
const MAX_ITERATIONS = shippedNumber("MAX_ITERATIONS");
const DEFAULT_ITERATIONS = shippedNumber("DEFAULT_ITERATIONS");
const SALT_BYTES = 16;
const IV_BYTES = 12;
const GCM_TAG_BYTES = 16;

// ---------------------------------------------------------------------------
// 1. Shipped source: algorithm, parameters and safety rails
// ---------------------------------------------------------------------------
section("1. shipped source parameters");

check("MAX_INPUT_CHARS is exported and is 2,000,000", MAX_INPUT_CHARS === 2_000_000, String(MAX_INPUT_CHARS));
check("MIN_ITERATIONS is exported and is 10,000", MIN_ITERATIONS === 10_000, String(MIN_ITERATIONS));
check("MAX_ITERATIONS is exported and is 1,000,000", MAX_ITERATIONS === 1_000_000, String(MAX_ITERATIONS));
check("DEFAULT_ITERATIONS is exported and is 600,000", DEFAULT_ITERATIONS === 600_000, String(DEFAULT_ITERATIONS));
check("default sits inside the supported range", DEFAULT_ITERATIONS >= MIN_ITERATIONS && DEFAULT_ITERATIONS <= MAX_ITERATIONS);

check("uses PBKDF2", /name: "PBKDF2"/.test(COMPONENT));
check("uses PBKDF2-HMAC-SHA256", /hash: "SHA-256"/.test(COMPONENT));
check("derives a 256-bit AES-GCM key", /name: "AES-GCM", length: 256/.test(COMPONENT));
check("uses AES-GCM for encryption", /crypto\.subtle\.encrypt\(\{ name: "AES-GCM", iv \}/.test(COMPONENT));
check("uses AES-GCM for decryption", /crypto\.subtle\.decrypt\(\{ name: "AES-GCM", iv: env\.iv \}/.test(COMPONENT));
check("generates a 16-byte salt", /new Uint8Array\(SALT_BYTES\)/.test(COMPONENT) && /const SALT_BYTES = 16;/.test(COMPONENT));
check("generates a 12-byte IV", /new Uint8Array\(IV_BYTES\)/.test(COMPONENT) && /const IV_BYTES = 12;/.test(COMPONENT));
check("uses crypto.getRandomValues for salt and IV", (COMPONENT.match(/crypto\.getRandomValues/g) ?? []).length === 2);
check("never uses Math.random", !/Math\.random/.test(COMPONENT));
check("writes envelope version 1", /v: 1,/.test(COMPONENT));
check("envelope stores iter, salt, iv and data", /iter: iterations,/.test(COMPONENT) && /salt: bytesToBase64\(salt\)/.test(COMPONENT) && /iv: bytesToBase64\(iv\)/.test(COMPONENT) && /data: bytesToBase64/.test(COMPONENT));

check("validates the envelope version", /env\.v !== 1/.test(COMPONENT));
check("validates iter is a whole number in range", /Number\.isInteger\(env\.iter\)/.test(COMPONENT) && /env\.iter < MIN_ITERATIONS/.test(COMPONENT) && /env\.iter > MAX_ITERATIONS/.test(COMPONENT));
check("validates salt is 16 bytes", /salt\.length !== SALT_BYTES/.test(COMPONENT));
check("validates IV is 12 bytes", /iv\.length !== IV_BYTES/.test(COMPONENT));
check("rejects a ciphertext shorter than the GCM tag", /data\.length < GCM_TAG_BYTES/.test(COMPONENT));
check("uses fatal UTF-8 decoding", /new TextDecoder\("utf-8", \{ fatal: true \}\)/.test(COMPONENT));
check("checks Web Crypto availability", /globalThis\.crypto\?\.subtle/.test(COMPONENT));
check("caps input on encrypt and decrypt", (COMPONENT.match(/text\.length > MAX_INPUT_CHARS/g) ?? []).length === 2);
check("reports the real byte length, not UTF-16 units", /formatBytes\(plaintext\.byteLength\)/.test(COMPONENT));
check("no network primitives in the component", !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(COMPONENT));
check("no upload or form submission", !/<form|type="file"/.test(COMPONENT));

// ---------------------------------------------------------------------------
// 2. Mirror of the shipped envelope rules
// ---------------------------------------------------------------------------
class EnvelopeError extends Error {}

function base64ToBytes(b64) {
  try {
    const raw = atob(b64.replace(/\s+/g, ""));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

function readEnvelope(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new EnvelopeError("That is not valid JSON. Paste the complete JSON envelope produced by this tool.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new EnvelopeError("That JSON is not an AES envelope object.");
  }
  const env = parsed;
  if (env.v !== 1) {
    throw new EnvelopeError("Unsupported envelope version. This tool reads version 1 envelopes only.");
  }
  if (typeof env.salt !== "string" || typeof env.iv !== "string" || typeof env.data !== "string") {
    throw new EnvelopeError("The envelope is missing its salt, iv, or data field.");
  }
  if (typeof env.iter !== "number" || !Number.isInteger(env.iter) || env.iter < MIN_ITERATIONS || env.iter > MAX_ITERATIONS) {
    throw new EnvelopeError(
      `The envelope's iteration count must be a whole number from ${MIN_ITERATIONS.toLocaleString()} to ${MAX_ITERATIONS.toLocaleString()}.`
    );
  }
  const salt = base64ToBytes(env.salt);
  const iv = base64ToBytes(env.iv);
  const data = base64ToBytes(env.data);
  if (!salt || !iv || !data) throw new EnvelopeError("The envelope contains invalid Base64.");
  if (salt.length !== SALT_BYTES) throw new EnvelopeError(`The envelope salt must be ${SALT_BYTES} bytes.`);
  if (iv.length !== IV_BYTES) throw new EnvelopeError(`The envelope IV must be ${IV_BYTES} bytes.`);
  if (data.length < GCM_TAG_BYTES) throw new EnvelopeError("The envelope ciphertext is too short.");
  return { iter: env.iter, salt, iv, data };
}

function withinCap(text) {
  return text.length <= MAX_INPUT_CHARS;
}

const b64 = (buf) => Buffer.from(buf).toString("base64");
const utf8 = (s) => Buffer.from(s, "utf8");

function nodeKey(passphrase, salt, iterations) {
  return pbkdf2Sync(utf8(passphrase), salt, iterations, 32, "sha256");
}

function nodeEncrypt(passphrase, salt, iv, plaintext, iterations) {
  const key = nodeKey(passphrase, salt, iterations);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([ct, cipher.getAuthTag()]);
}

function nodeDecrypt(passphrase, salt, iv, data, iterations) {
  const key = nodeKey(passphrase, salt, iterations);
  const tag = data.subarray(data.length - GCM_TAG_BYTES);
  const ct = data.subarray(0, data.length - GCM_TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]);
}

function makeEnvelope(passphrase, plaintext, iterations = MIN_ITERATIONS) {
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  return {
    v: 1,
    iter: iterations,
    salt: b64(salt),
    iv: b64(iv),
    data: b64(nodeEncrypt(passphrase, salt, iv, utf8(plaintext), iterations)),
  };
}

async function webcryptoEncrypt(passphrase, salt, iv, plaintext, iterations) {
  const material = await webcrypto.subtle.importKey("raw", utf8(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await webcrypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );
  const enc = await webcrypto.subtle.encrypt({ name: "AES-GCM", iv }, key, utf8(plaintext));
  return Buffer.from(enc);
}

async function webcryptoDecrypt(passphrase, salt, iv, data, iterations) {
  const material = await webcrypto.subtle.importKey("raw", utf8(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await webcrypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  return Buffer.from(await webcrypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data));
}

// ---------------------------------------------------------------------------
// 3. Crypto correctness: node:crypto <-> WebCrypto cross-checks
// ---------------------------------------------------------------------------
section("3. crypto correctness");

{
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const iterations = MIN_ITERATIONS;
  const passphrase = "correct horse battery staple";
  const plaintext = "Secret message 🔐\nline two — 日本語";

  const material = await webcrypto.subtle.importKey("raw", utf8(passphrase), "PBKDF2", false, ["deriveBits"]);
  const bits = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    256
  );
  const webKey = Buffer.from(bits);
  const nodeKeyBytes = nodeKey(passphrase, salt, iterations);
  check("PBKDF2-HMAC-SHA256 keys match byte for byte", webKey.equals(nodeKeyBytes));

  const nodeCt = nodeEncrypt(passphrase, salt, iv, utf8(plaintext), iterations);
  const webPt = await webcryptoDecrypt(passphrase, salt, iv, nodeCt, iterations);
  check("node:crypto ciphertext decrypts through WebCrypto", webPt.toString("utf8") === plaintext);

  const webCt = await webcryptoEncrypt(passphrase, salt, iv, plaintext, iterations);
  const nodePt = nodeDecrypt(passphrase, salt, iv, webCt, iterations);
  check("WebCrypto ciphertext decrypts through node:crypto", nodePt.toString("utf8") === plaintext);

  const wrong = nodeDecrypt(passphrase, salt, iv, webCt, iterations);
  check("GCM tag is 16 bytes and included in data", webCt.length === utf8(plaintext).length + GCM_TAG_BYTES && wrong.length === utf8(plaintext).length);

  let wrongPassphrase = false;
  try {
    nodeDecrypt("wrong passphrase", salt, iv, webCt, iterations);
  } catch {
    wrongPassphrase = true;
  }
  check("wrong passphrase fails authentication", wrongPassphrase);

  const tampered = Buffer.from(webCt);
  tampered[tampered.length - 1] ^= 0x01;
  let tamperedFails = false;
  try {
    nodeDecrypt(passphrase, salt, iv, tampered, iterations);
  } catch {
    tamperedFails = true;
  }
  check("tampered tag fails authentication", tamperedFails);

  const tamperedCt = Buffer.from(webCt);
  tamperedCt[0] ^= 0x01;
  let tamperedCtFails = false;
  try {
    nodeDecrypt(passphrase, salt, iv, tamperedCt, iterations);
  } catch {
    tamperedCtFails = true;
  }
  check("tampered ciphertext fails authentication", tamperedCtFails);
}

{
  const passphrase = "same passphrase";
  const plaintext = "same text";
  const a = makeEnvelope(passphrase, plaintext);
  const b = makeEnvelope(passphrase, plaintext);
  check("random salt and IV make repeated encryptions differ", a.salt !== b.salt && a.iv !== b.iv && a.data !== b.data);
  check("same passphrase decrypts both", nodeDecrypt(passphrase, Buffer.from(a.salt, "base64"), Buffer.from(a.iv, "base64"), Buffer.from(a.data, "base64"), a.iter).toString("utf8") === plaintext && nodeDecrypt(passphrase, Buffer.from(b.salt, "base64"), Buffer.from(b.iv, "base64"), Buffer.from(b.data, "base64"), b.iter).toString("utf8") === plaintext);
}

// ---------------------------------------------------------------------------
// 4. Envelope validation and key handling
// ---------------------------------------------------------------------------
section("4. envelope validation");

{
  const good = makeEnvelope("pass", "hello");
  const parsed = readEnvelope(JSON.stringify(good));
  check("a valid envelope is accepted", parsed.iter === good.iter && parsed.salt.length === SALT_BYTES && parsed.iv.length === IV_BYTES && parsed.data.length === 5 + GCM_TAG_BYTES);

  const empty = makeEnvelope("pass", "");
  const emptyParsed = readEnvelope(JSON.stringify(empty));
  check("an empty plaintext produces a 16-byte tag and is accepted", emptyParsed.data.length === GCM_TAG_BYTES);
  check("an empty plaintext round-trips", nodeDecrypt("pass", emptyParsed.salt, emptyParsed.iv, emptyParsed.data, emptyParsed.iter).toString("utf8") === "");

  const big = "x".repeat(100_000);
  const bigEnv = makeEnvelope("pass", big);
  const bigParsed = readEnvelope(JSON.stringify(bigEnv));
  check("a 100 KB plaintext round-trips", nodeDecrypt("pass", bigParsed.salt, bigParsed.iv, bigParsed.data, bigParsed.iter).toString("utf8") === big);

  const cases = [
    ["invalid JSON", "{not json", /not valid JSON/],
    ["JSON array", "[]", /not an AES envelope object/],
    ["JSON null", "null", /not an AES envelope object/],
    ["wrong version", JSON.stringify({ ...good, v: 2 }), /Unsupported envelope version/],
    ["missing data", JSON.stringify({ v: 1, iter: good.iter, salt: good.salt, iv: good.iv }), /missing its salt, iv, or data/],
    ["string iterations", JSON.stringify({ ...good, iter: "150000" }), /iteration count must be a whole number/],
    ["fractional iterations", JSON.stringify({ ...good, iter: 10_000.5 }), /iteration count must be a whole number/],
    ["iterations below range", JSON.stringify({ ...good, iter: 9_999 }), /iteration count must be a whole number/],
    ["iterations above range", JSON.stringify({ ...good, iter: 1_000_001 }), /iteration count must be a whole number/],
    ["absurd iterations", JSON.stringify({ ...good, iter: 1_000_000_000_000 }), /iteration count must be a whole number/],
    ["invalid Base64", JSON.stringify({ ...good, salt: "!!!" }), /invalid Base64/],
    ["15-byte salt", JSON.stringify({ ...good, salt: b64(randomBytes(15)) }), /salt must be 16 bytes/],
    ["17-byte salt", JSON.stringify({ ...good, salt: b64(randomBytes(17)) }), /salt must be 16 bytes/],
    ["11-byte IV", JSON.stringify({ ...good, iv: b64(randomBytes(11)) }), /IV must be 12 bytes/],
    ["13-byte IV", JSON.stringify({ ...good, iv: b64(randomBytes(13)) }), /IV must be 12 bytes/],
    ["15-byte ciphertext", JSON.stringify({ ...good, data: b64(randomBytes(15)) }), /ciphertext is too short/],
  ];
  for (const [name, input, pattern] of cases) {
    let message = "";
    try {
      readEnvelope(input);
    } catch (e) {
      message = e instanceof EnvelopeError ? e.message : `unexpected ${e}`;
    }
    check(`rejects ${name} with a specific message`, pattern.test(message), message);
  }

  const started = Date.now();
  let rejectedFast = false;
  try {
    readEnvelope(JSON.stringify({ ...good, iter: 1_000_000_000_000 }));
  } catch {
    rejectedFast = true;
  }
  check("an absurd iteration count is rejected before any key work", rejectedFast && Date.now() - started < 100);

  check("the cap is enforced at 2,000,000 characters", withinCap("x".repeat(MAX_INPUT_CHARS)) && !withinCap("x".repeat(MAX_INPUT_CHARS + 1)));
  check("the cap is disclosed as 2,000,000 characters", MAX_INPUT_CHARS === 2_000_000);
}

// ---------------------------------------------------------------------------
// 5. Copy truthfulness
// ---------------------------------------------------------------------------
section("5. copy truthfulness");

{
  const content = JSON.stringify(CONTENT);
  const allCopy = `${content}\n${COMPONENT}\n${TOOLS_SRC}`;
  check("no 'military-grade' claim", !/military-grade/i.test(allCopy));
  check("no 'quantum-resistant' claim", !/quantum-resistant/i.test(allCopy));
  check("no NSA TOP SECRET claim", !/TOP SECRET/i.test(allCopy));
  check("no 'safe from computational attacks' claim", !/safe from computational attacks/i.test(allCopy));
  check("no 'compatible with other AES-GCM implementations' claim", !/compatible with other AES-GCM implementations/i.test(allCopy));
  check("no unsupported CBC claim", !/cbc/i.test(SEO_ROW));
  check("copy names AES-256-GCM", /AES-256-GCM/.test(content));
  check("copy names PBKDF2-HMAC-SHA256", /PBKDF2-HMAC-SHA256/.test(content));
  check("copy states the 600,000 default", /600,000/.test(content));
  check("copy states the 10,000 to 1,000,000 range", /10,000 to 1,000,000/.test(content));
  check("copy states there is no recovery", /no recovery/i.test(content));
  check("copy states text only", /text only/i.test(content));
  check("copy says the envelope is this tool's own format", /this tool's own format/i.test(content));
  check("copy says it is not a drop-in format", /not a drop-in format/i.test(content));
  check("copy says modified envelopes fail authentication", /modified envelope fails|tamper-evident/i.test(content));
  check("copy says the iteration count is stored in the envelope", /stored in the envelope|read from the envelope/i.test(content));
  check("component footnote says the envelope stores salt, IV and iterations", /envelope stores its salt, IV, and\s+iteration count/i.test(COMPONENT));
  check("component footnote does not imply the slider matters on decrypt", !/\(and iterations\)/.test(COMPONENT));
  check("component discloses the input cap", /Input is capped at/.test(COMPONENT));
  check("component says the iteration count is read from the envelope in decrypt mode", /Read from the envelope/.test(COMPONENT));
  check("registry description says self-contained, not portable", /self-contained JSON envelope/.test(TOOLS_SRC) && !/portable JSON envelope/.test(TOOLS_SRC));
  check("SEO row keeps the AES GCM intent", /aes gcm/i.test(SEO_ROW));
}

// ---------------------------------------------------------------------------
// 6. Accessibility wiring
// ---------------------------------------------------------------------------
section("6. accessibility");

check("passphrase label is associated", /htmlFor=\{passphraseId\}/.test(COMPONENT) && /id=\{passphraseId\}/.test(COMPONENT));
check("iterations label is associated", /htmlFor=\{iterationsId\}/.test(COMPONENT) && /id=\{iterationsId\}/.test(COMPONENT));
check("passphrase hint is described", /aria-describedby=\{passphraseHintId\}/.test(COMPONENT));
check("iterations hint is described", /aria-describedby=\{iterationsHintId\}/.test(COMPONENT));
check("input has a mode-aware accessible name", /aria-label=\{mode === "encrypt" \? "Text to encrypt" : "JSON envelope to decrypt"\}/.test(COMPONENT));
check("output has a mode-aware accessible name", /aria-label=\{mode === "encrypt" \? "Encrypted JSON envelope" : "Decrypted text"\}/.test(COMPONENT));
check("mode buttons expose aria-pressed", /aria-pressed=\{mode === m\}/.test(COMPONENT));
check("mode group has a name", /role="group" aria-label="Encrypt or decrypt mode"/.test(COMPONENT));
check("success message is a status live region", /role="status" aria-live="polite"/.test(COMPONENT));
check("error is an alert", /role="alert"/.test(COMPONENT));
check("decorative icons are aria-hidden", (COMPONENT.match(/aria-hidden="true"/g) ?? []).length >= 5);
check("mode buttons meet the 44px target", /min-h-11/.test(COMPONENT));
check("small print uses slate-500, not slate-400", !/text-slate-400/.test(COMPONENT));
check("password input opts out of password-manager autofill", /autoComplete="new-password"/.test(COMPONENT));
check("copy button is labelled by mode", /ariaLabel=\{mode === "encrypt" \? "Copy encrypted envelope" : "Copy decrypted text"\}/.test(COMPONENT));
check("copy button is disabled without output", /disabled=\{!output \|\| busy\}/.test(COMPONENT));

// ---------------------------------------------------------------------------
// 7. Registry, SEO and guides
// ---------------------------------------------------------------------------
section("7. registry, SEO and guides");

check("registry contains exactly 124 tools", REGISTRY_SLUGS.length === 124, String(REGISTRY_SLUGS.length));
check("registry has one aes-encryption entry", REGISTRY_SLUGS.filter((s) => s === "aes-encryption").length === 1);
check("registry name", /name: "AES Encrypt \/ Decrypt"/.test(AES_BLOCK));
check("registry tagline", /tagline: "AES-256-GCM encryption"/.test(AES_BLOCK));
check("registry category", /category: "Encode & Decode"/.test(AES_BLOCK));
check("registry icon", /icon: Lock/.test(AES_BLOCK));
check("registry accent", /accent: "text-rose-600"/.test(AES_BLOCK));
check("ToolMount maps the slug to the component", /"aes-encryption": dynamic\(\s*\(\) => import\("@\/features\/aes-encryption\/AesEncryption"\)/.test(MOUNT_SRC));
check("sitemap emits every tool route", /TOOLS\.map\(\(tool\) => \(\{[\s\S]*?\/tools\/\$\{tool\.slug\}/.test(SITEMAP_SRC));

check("content has 6 features", CONTENT.features.length === 6, String(CONTENT.features.length));
check("content has 5 howTo steps", CONTENT.howTo.length === 5, String(CONTENT.howTo.length));
check("content has 5 FAQs", CONTENT.faq.length === 5, String(CONTENT.faq.length));
check("content has 3 related slugs", CONTENT.relatedSlugs.length === 3, String(CONTENT.relatedSlugs.length));
check("related slugs all exist", CONTENT.relatedSlugs.every((s) => REGISTRY_SLUGS.includes(s)), CONTENT.relatedSlugs.join(","));
check("related slugs exclude self", !CONTENT.relatedSlugs.includes("aes-encryption"));
check("related graph is reciprocal from hash-generator", /"relatedSlugs": \[\s*"checksum-calculator",\s*"aes-encryption"/.test(readFileSync("src/lib/tool-content.ts", "utf8")));
check("related graph is reciprocal from password-generator", /"relatedSlugs": \[\s*"hash-generator",\s*"aes-encryption"/.test(readFileSync("src/lib/tool-content.ts", "utf8")));

check("SEO row exists", /"aes-encryption": \[/.test(SEO_SRC));
check("SEO keywords are non-empty and unique", new Set(SEO_ROW.split(",").map((s) => s.trim())).size === SEO_ROW.split(",").length && SEO_ROW.trim().length > 0);
check("every guide points at a registered tool", GUIDES.every((g) => REGISTRY_SLUGS.includes(g.toolSlug)));
check("no guide points at aes-encryption yet (accepted residual)", !GUIDES.some((g) => g.toolSlug === "aes-encryption"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
