// Production-Chrome e2e for "AES Encrypt / Decrypt".
//
// The cap numbers are read out of src/features/aes-encryption/AesEncryption.tsx
// at run time. Crypto correctness is checked against node:crypto in both
// directions: the envelope the browser produces is decrypted here with
// node:crypto, and an envelope made here with node:crypto is decrypted through
// the real UI. Copy assertions are taken from the component's own root so they
// cannot match another tool's page furniture.
//
//   node e2e/aes-encryption-browser.mjs        # expects a server on :3801
//   BASE_URL=http://localhost:3001 node e2e/aes-encryption-browser.mjs

import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from "node:crypto";

const BASE_URL = process.env.BASE_URL || "http://localhost:3801";
const PAGE = `${BASE_URL}/use/aes-encryption`;
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = readFileSync(join(REPO, "src/features/aes-encryption/AesEncryption.tsx"), "utf8");

function shippedNumber(name) {
  const m = new RegExp(`export const ${name} = ([0-9_]+);`).exec(SRC);
  if (!m) throw new Error(`${name} is not declared in AesEncryption.tsx`);
  return Number(m[1].replace(/_/g, ""));
}
const MAX_INPUT_CHARS = shippedNumber("MAX_INPUT_CHARS");
const MIN_ITERATIONS = shippedNumber("MIN_ITERATIONS");
const MAX_ITERATIONS = shippedNumber("MAX_ITERATIONS");
const DEFAULT_ITERATIONS = shippedNumber("DEFAULT_ITERATIONS");
const SALT_BYTES = 16;
const IV_BYTES = 12;
const GCM_TAG_BYTES = 16;
const n = (v) => v.toLocaleString("en-US");

const b64 = (buf) => Buffer.from(buf).toString("base64");
const utf8 = (s) => Buffer.from(s, "utf8");

function nodeKey(passphrase, salt, iterations) {
  return pbkdf2Sync(utf8(passphrase), salt, iterations, 32, "sha256");
}
function nodeEncrypt(passphrase, salt, iv, plaintext, iterations) {
  const cipher = createCipheriv("aes-256-gcm", nodeKey(passphrase, salt, iterations), iv);
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([ct, cipher.getAuthTag()]);
}
function nodeDecrypt(passphrase, salt, iv, data, iterations) {
  const tag = data.subarray(data.length - GCM_TAG_BYTES);
  const ct = data.subarray(0, data.length - GCM_TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", nodeKey(passphrase, salt, iterations), iv);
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
function readEnvelope(envelope) {
  return {
    iter: envelope.iter,
    salt: Buffer.from(envelope.salt, "base64"),
    iv: Buffer.from(envelope.iv, "base64"),
    data: Buffer.from(envelope.data, "base64"),
  };
}

let passed = 0;
let failed = 0;
function check(ok, label, extra = "") {
  if (ok) {
    passed++;
    console.log(`ok  ${label}`);
  } else {
    failed++;
    console.error(`NOT OK  ${label}${extra ? ` — ${String(extra).slice(0, 400)}` : ""}`);
  }
}
const section = (title) => console.log(`\n--- ${title}`);

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
page.setDefaultTimeout(30000);
page.on("dialog", (d) => d.dismiss());

const consoleIssues = [];
const pageErrors = [];
const offOrigin = [];
const nonGet = [];
const requests = [];
page.on("console", (m) => {
  const t = m.text();
  if (/hydrat|didn't match|occurred during hydration|Server Components render/i.test(t)) consoleIssues.push(t);
});
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("request", (r) => {
  const url = r.url();
  let postData = "";
  try {
    postData = r.postData() ?? "";
  } catch {
    postData = "";
  }
  requests.push({ url, method: r.method(), postData });
  if (!url.startsWith(BASE_URL) && !url.startsWith("data:") && !url.startsWith("blob:")) offOrigin.push(url);
  if (r.method() !== "GET") nonGet.push(`${r.method()} ${url}`);
});

const tool = () => page.locator("div.space-y-4.w-full").first();
const modeGroup = () => page.getByRole("group", { name: "Encrypt or decrypt mode" });
const modeButton = (name) => modeGroup().getByRole("button", { name, exact: true });
const actionButton = (name) => page.getByRole("button", { name, exact: true }).last();
const input = (mode) => page.getByLabel(mode === "encrypt" ? "Text to encrypt" : "JSON envelope to decrypt");
const output = (mode) => page.getByLabel(mode === "encrypt" ? "Encrypted JSON envelope" : "Decrypted text", { exact: true });
const passphrase = () => page.getByLabel("Passphrase", { exact: true });
const iterations = () => page.getByLabel(/PBKDF2 iterations:/);
const iterationLabel = async () =>
  (await iterations().evaluate((el) => el.labels?.[0]?.textContent ?? "")) || "";
const success = () => tool().locator('div[role="status"][aria-live="polite"]');
const errorBox = () => tool().locator('[role="alert"]');
const copyButton = (name) => page.getByRole("button", { name, exact: true });

async function settle(ms = 100) {
  await page.waitForTimeout(ms);
}

async function runAction(mode) {
  await actionButton(mode === "encrypt" ? "Encrypt" : "Decrypt").click();
  await page.waitForTimeout(150);
  await page.waitForFunction(() => {
    const root = document.querySelector("div.space-y-4.w-full");
    if (!root) return false;
    const alert = root.querySelector('[role="alert"]');
    const status = root.querySelector('div[role="status"][aria-live="polite"]');
    const busy = [...root.querySelectorAll("button")].some((b) => (b.textContent || "").includes("Working…"));
    return !busy && (!!(alert && alert.textContent.trim()) || !!(status && status.textContent.trim()));
  }, { timeout: 30000 });
  await settle(50);
}

async function setTextarea(label, value) {
  await page.evaluate(
    ({ label, value }) => {
      const el = document.querySelector(`textarea[aria-label="${label}"]`);
      if (!el) throw new Error(`textarea ${label} not found`);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    },
    { label, value }
  );
}

async function readClipboard() {
  return page.evaluate(() => navigator.clipboard.readText());
}

try {
  section("load and defaults");
  await page.goto(PAGE, { waitUntil: "networkidle" });
  await settle(300);
  check(page.url().includes("/use/aes-encryption"), "renders the use route", page.url());
  check((await tool().count()) === 1, "tool root is present");
  check((await modeGroup().count()) === 1, "mode group is named");
  check((await modeButton("Encrypt").getAttribute("aria-pressed")) === "true", "encrypt is the default mode");
  check((await modeButton("Decrypt").getAttribute("aria-pressed")) === "false", "decrypt is not pressed");
  check((await input("encrypt").inputValue()) === "Secret message 🔐", "default demo text is present");
  check((await passphrase().inputValue()) === "", "passphrase starts empty");
  check((await passphrase().getAttribute("type")) === "password", "passphrase is masked");
  check((await passphrase().getAttribute("autocomplete")) === "new-password", "passphrase opts out of autofill");
  check((await iterations().count()) === 1, "iterations slider is present in encrypt mode");
  check((await iterations().getAttribute("min")) === String(MIN_ITERATIONS), "slider min comes from the shipped constant");
  check((await iterations().getAttribute("max")) === String(MAX_ITERATIONS), "slider max comes from the shipped constant");
  check((await iterations().inputValue()) === String(DEFAULT_ITERATIONS), "slider defaults to the shipped default");
  check(/600,000/.test(await iterationLabel()), "iteration label shows the default", await iterationLabel());
  check((await output("encrypt").inputValue()) === "", "output starts empty");
  check((await output("encrypt").getAttribute("readonly")) !== null, "output is read-only");
  check((await output("encrypt").getAttribute("tabindex")) === "-1", "output is skipped by tab order");
  check((await copyButton("Copy encrypted envelope").isDisabled()) === true, "copy is disabled without output");
  check((await errorBox().count()) === 0, "no error on boot");
  check((await success().count()) === 0, "no status on boot");
  check(/17 \/ 2,000,000 characters/.test(await tool().textContent()), "character counter uses the shipped cap");
  check((await page.locator('input[type="file"], form').count()) === 0, "no file input and no form");
  check((await page.getByRole("heading", { name: "AES Encrypt / Decrypt", exact: true }).count()) >= 1, "page names the tool");

  const footnote = tool().locator("p").filter({ hasText: "AES-256-GCM with a random salt" });
  const footnoteText = (await footnote.textContent()) || "";
  check(/envelope stores its salt, IV, and\s+iteration count/.test(footnoteText), "footnote says the envelope stores its parameters");
  check(/Input is capped at 2,000,000 characters/.test(footnoteText), "footnote discloses the cap");
  check(!/\(and iterations\)/.test(footnoteText), "footnote no longer implies the slider matters on decrypt");
  const footnoteClass = (await footnote.getAttribute("class")) || "";
  check(/text-slate-500/.test(footnoteClass) && !/text-slate-400/.test(footnoteClass), "footnote uses slate-500 contrast", footnoteClass);

  section("encrypt: browser → node:crypto");
  const pass = "correct horse battery staple";
  const plaintext = "Secret message 🔐";
  await passphrase().fill(pass);
  await runAction("encrypt");
  const envelopeText = await output("encrypt").inputValue();
  let envelope = null;
  try {
    envelope = JSON.parse(envelopeText);
  } catch {
    envelope = null;
  }
  check(envelope !== null, "output is valid JSON");
  check(envelope?.v === 1, "envelope version is 1", String(envelope?.v));
  check(envelope?.iter === DEFAULT_ITERATIONS, "envelope records the default iteration count", String(envelope?.iter));
  check(Buffer.from(envelope?.salt ?? "", "base64").length === SALT_BYTES, "salt is 16 bytes");
  check(Buffer.from(envelope?.iv ?? "", "base64").length === IV_BYTES, "IV is 12 bytes");
  const expectedBytes = utf8(plaintext).length + GCM_TAG_BYTES;
  check(Buffer.from(envelope?.data ?? "", "base64").length === expectedBytes, "ciphertext is plaintext bytes plus the 16-byte tag", `${Buffer.from(envelope?.data ?? "", "base64").length} vs ${expectedBytes}`);
  check(/Encrypted 19 B → 35 B \(AES-256-GCM\)\./.test((await success().textContent()) || ""), "success message reports UTF-8 bytes, not UTF-16 units", await success().textContent());
  check((await errorBox().count()) === 0, "no error after encrypting");
  const nodePlain = nodeDecrypt(pass, Buffer.from(envelope.salt, "base64"), Buffer.from(envelope.iv, "base64"), Buffer.from(envelope.data, "base64"), envelope.iter).toString("utf8");
  check(nodePlain === plaintext, "node:crypto decrypts the browser envelope", nodePlain);
  check((await copyButton("Copy encrypted envelope").isEnabled()) === true, "copy is enabled with output");
  await copyButton("Copy encrypted envelope").click();
  await settle(100);
  check((await readClipboard()) === envelopeText, "copy puts the exact envelope on the clipboard");

  section("use as input and decrypt");
  await page.getByRole("button", { name: "Use as input", exact: true }).click();
  await settle(100);
  check((await modeButton("Decrypt").getAttribute("aria-pressed")) === "true", "Use as input switches to decrypt");
  check((await input("decrypt").inputValue()) === envelopeText, "Use as input moves the envelope into the input");
  check((await output("decrypt").inputValue()) === "", "Use as input clears the old output");
  check((await iterations().count()) === 0, "decrypt mode hides the iteration slider");
  check(/Read from the envelope/.test(await tool().textContent()), "decrypt mode explains where iterations come from");
  check((await passphrase().inputValue()) === pass, "the passphrase is kept across the switch");
  await runAction("decrypt");
  check((await output("decrypt").inputValue()) === plaintext, "the envelope decrypts to the original text", await output("decrypt").inputValue());
  check(/Decrypted successfully\./.test((await success().textContent()) || ""), "success message is shown");
  check((await errorBox().count()) === 0, "no error after decrypting");
  check((await copyButton("Copy decrypted text").isEnabled()) === true, "copy is enabled for decrypted text");
  await copyButton("Copy decrypted text").click();
  await settle(100);
  check((await readClipboard()) === plaintext, "copy puts the exact plaintext on the clipboard");

  section("wrong passphrase and tamper detection");
  await passphrase().fill("wrong passphrase");
  await runAction("decrypt");
  check(/passphrase is wrong or the envelope was modified/.test((await errorBox().textContent()) || ""), "wrong passphrase is refused", await errorBox().textContent());
  check((await output("decrypt").inputValue()) === "", "a failed decrypt clears the output");
  check((await success().count()) === 0, "a failed decrypt shows no success message");

  const tampered = {
    ...envelope,
    data: (() => {
      const bytes = Buffer.from(envelope.data, "base64");
      bytes[0] ^= 0x01;
      return bytes.toString("base64");
    })(),
  };
  await input("decrypt").fill(JSON.stringify(tampered));
  await passphrase().fill(pass);
  await runAction("decrypt");
  check(/passphrase is wrong or the envelope was modified/.test((await errorBox().textContent()) || ""), "a modified ciphertext is refused");

  section("node:crypto → browser");
  const nodePass = "node passphrase";
  const nodeText = "Node encrypted — 日本語 🔐";
  const nodeEnv = makeEnvelope(nodePass, nodeText, MIN_ITERATIONS);
  await input("decrypt").fill(JSON.stringify(nodeEnv));
  await passphrase().fill(nodePass);
  await runAction("decrypt");
  check((await output("decrypt").inputValue()) === nodeText, "the browser decrypts a node:crypto envelope", await output("decrypt").inputValue());
  check((await errorBox().count()) === 0, "no error on a valid node envelope");

  section("invalid envelopes are named, not hand-waved");
  await input("decrypt").fill("{oops");
  await runAction("decrypt");
  check(/not valid JSON/.test((await errorBox().textContent()) || ""), "invalid JSON is named");

  await input("decrypt").fill(JSON.stringify({ ...nodeEnv, v: 2 }));
  await runAction("decrypt");
  check(/Unsupported envelope version/.test((await errorBox().textContent()) || ""), "an unsupported version is named");

  const started = Date.now();
  await input("decrypt").fill(JSON.stringify({ ...nodeEnv, iter: MAX_ITERATIONS + 1 }));
  await runAction("decrypt");
  const iterationElapsed = Date.now() - started;
  check(/iteration count must be a whole number/.test((await errorBox().textContent()) || ""), "an out-of-range iteration count is refused");
  check(iterationElapsed < 2000, "the absurd iteration count is rejected without hanging the tab", `${iterationElapsed}ms`);

  await input("decrypt").fill(JSON.stringify({ ...nodeEnv, salt: b64(randomBytes(15)) }));
  await runAction("decrypt");
  check(/salt must be 16 bytes/.test((await errorBox().textContent()) || ""), "a short salt is refused");

  await input("decrypt").fill(JSON.stringify({ ...nodeEnv, iv: b64(randomBytes(11)) }));
  await runAction("decrypt");
  check(/IV must be 12 bytes/.test((await errorBox().textContent()) || ""), "a short IV is refused");

  await input("decrypt").fill(JSON.stringify({ ...nodeEnv, data: b64(randomBytes(15)) }));
  await runAction("decrypt");
  check(/ciphertext is too short/.test((await errorBox().textContent()) || ""), "a short ciphertext is refused");

  await input("decrypt").fill(JSON.stringify({ ...nodeEnv, data: "!!!" }));
  await runAction("decrypt");
  check(/invalid Base64/.test((await errorBox().textContent()) || ""), "invalid Base64 is named");

  section("input cap and empty passphrase");
  await modeButton("Encrypt").click();
  await settle(100);
  await setTextarea("Text to encrypt", "x".repeat(MAX_INPUT_CHARS + 1));
  await settle(100);
  check(new RegExp(`${n(MAX_INPUT_CHARS + 1)} / ${n(MAX_INPUT_CHARS)} characters`).test(await tool().textContent()), "the counter shows the real over-cap count");
  await passphrase().fill(pass);
  await runAction("encrypt");
  check(/Input is limited to 2,000,000 characters/.test((await errorBox().textContent()) || ""), "the cap is refused with the shipped number");
  check(/2,000,001/.test((await errorBox().textContent()) || ""), "the refusal reports the real input length");
  check((await output("encrypt").inputValue()) === "", "an over-cap input produces no output");

  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await settle(100);
  check((await input("encrypt").inputValue()) === "", "Clear empties the input");
  check((await passphrase().inputValue()) === "", "Clear empties the passphrase");
  check((await output("encrypt").inputValue()) === "", "Clear empties the output");
  check((await errorBox().count()) === 0, "Clear removes the error");
  check(/0 \/ 2,000,000 characters/.test(await tool().textContent()), "Clear resets the counter");

  await input("encrypt").fill("hello");
  await runAction("encrypt");
  check(/Enter a passphrase first\./.test((await errorBox().textContent()) || ""), "an empty passphrase is named");

  section("iteration slider controls the envelope");
  await iterations().focus();
  await page.keyboard.press("Home");
  await settle(100);
  check(new RegExp(n(MIN_ITERATIONS)).test(await iterationLabel()), "Home moves the slider to the shipped minimum", await iterationLabel());
  await passphrase().fill("min iterations");
  await runAction("encrypt");
  const minEnvelope = JSON.parse(await output("encrypt").inputValue());
  check(minEnvelope.iter === MIN_ITERATIONS, "the envelope records the slider value", String(minEnvelope.iter));
  const minPlain = nodeDecrypt("min iterations", Buffer.from(minEnvelope.salt, "base64"), Buffer.from(minEnvelope.iv, "base64"), Buffer.from(minEnvelope.data, "base64"), minEnvelope.iter).toString("utf8");
  check(minPlain === "hello", "a non-default iteration envelope still interops", minPlain);

  section("mobile containment and a11y");
  await page.setViewportSize({ width: 375, height: 667 });
  await settle(150);
  const overflow = await page.evaluate(() => {
    const root = document.querySelector("div.space-y-4.w-full");
    let maxRight = 0;
    for (const child of root.querySelectorAll("*")) {
      const r = child.getBoundingClientRect();
      if (r.width) maxRight = Math.max(maxRight, r.right);
    }
    return maxRight - document.documentElement.clientWidth;
  });
  check(overflow <= 1, "no horizontal overflow in the tool at 375px", `${overflow}px`);
  await page.setViewportSize({ width: 1280, height: 900 });

  check((await passphrase().count()) === 1, "passphrase has an associated label");
  check((await input("encrypt").count()) === 1, "input has an accessible name");
  check((await output("encrypt").count()) === 1, "output has an accessible name");
  const modeBox = await modeButton("Encrypt").boundingBox();
  check(modeBox !== null && modeBox.height >= 44, "mode buttons meet the 44px target", String(modeBox?.height));
  await passphrase().focus();
  check((await page.evaluate(() => document.activeElement?.tagName)) === "INPUT", "the passphrase is keyboard reachable");
  const focusRing = await passphrase().evaluate((el) => getComputedStyle(el).boxShadow);
  check(focusRing !== "none", "the passphrase focus ring is visible", focusRing);

  section("network and privacy");
  check(requests.length > 0, "the request log is meaningful");
  check(offOrigin.length === 0, "no off-origin requests", offOrigin.slice(0, 3).join(" "));
  check(nonGet.length === 0, "no non-GET requests", nonGet.slice(0, 3).join(" "));
  check(pageErrors.length === 0, "no page errors", pageErrors.slice(0, 2).join(";"));
  check(consoleIssues.length === 0, "no hydration or render errors", consoleIssues.slice(0, 2).join(";"));
  const leaked = requests.filter(
    (r) =>
      r.url.includes(plaintext) ||
      r.url.includes(pass) ||
      r.url.includes(nodeText) ||
      r.postData.includes(plaintext) ||
      r.postData.includes(pass) ||
      r.postData.includes(nodeText)
  );
  check(leaked.length === 0, "plaintext and passphrases never appear in a request", leaked.slice(0, 2).map((r) => r.url).join(" "));

  section("/tools copy is honest");
  await page.goto(`${BASE_URL}/tools/aes-encryption`, { waitUntil: "networkidle" });
  await settle(300);
  const body = (await page.locator("body").textContent()) || "";
  check(/AES-256-GCM/.test(body), "the landing page names AES-256-GCM");
  check(/PBKDF2-HMAC-SHA256/.test(body), "the landing page names PBKDF2-HMAC-SHA256");
  check(/600,000/.test(body), "the landing page states the default iteration count");
  check(/this tool's own format/.test(body), "the landing page says the envelope format is this tool's own");
  check(/not a drop-in format/.test(body), "the landing page says it is not a drop-in format");
  check(/no recovery/i.test(body), "the landing page states there is no recovery");
  check(!/military-grade/i.test(body), "no military-grade claim");
  check(!/quantum-resistant/i.test(body), "no quantum-resistant claim");
  check(!/TOP SECRET/.test(body), "no TOP SECRET claim");
  check(!/safe from computational attacks/i.test(body), "no 'safe from computational attacks' claim");
  check(!/compatible with other AES-GCM implementations/i.test(body), "no false drop-in compatibility claim");
  check((await page.locator('a[href="/tools/hash-generator"]').count()) > 0, "related hash-generator link is present");
  check((await page.locator('a[href="/tools/password-generator"]').count()) > 0, "related password-generator link is present");
  check((await page.locator('a[href="/tools/base64"]').count()) > 0, "related base64 link is present");
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  check(canonical === "https://braincoder.sardar.dev/tools/aes-encryption", "canonical points at the production tool URL", String(canonical));

  section("sitemap");
  const sitemapRes = await page.request.get(`${BASE_URL}/sitemap.xml`);
  const sitemap = await sitemapRes.text();
  check(sitemapRes.status() === 200, "sitemap responds 200", String(sitemapRes.status()));
  check(sitemap.includes("https://braincoder.sardar.dev/tools/aes-encryption"), "sitemap lists the canonical tool URL");
  check(!sitemap.includes("/use/aes-encryption"), "sitemap does not list the noindex use route");
} catch (e) {
  failed++;
  console.error(e);
} finally {
  await context.close();
  await browser.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}
