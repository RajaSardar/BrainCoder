"use client";

import { useId, useState } from "react";
import { ArrowDownUp, Lock, Unlock, Loader2 } from "lucide-react";
import { Button, StyledTextarea, CopyButton } from "@/components/ui";

export const MAX_INPUT_CHARS = 2_000_000;
export const MIN_ITERATIONS = 10_000;
export const MAX_ITERATIONS = 1_000_000;
export const DEFAULT_ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const GCM_TAG_BYTES = 16;

class EnvelopeError extends Error {}

function bytesToBase64(bytes: Uint8Array<ArrayBuffer>): string {
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> | null {
  try {
    const raw = atob(b64.replace(/\s+/g, ""));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

interface Envelope {
  v: 1;
  iter: number;
  salt: string;
  iv: string;
  data: string;
}

interface ParsedEnvelope {
  iter: number;
  salt: Uint8Array<ArrayBuffer>;
  iv: Uint8Array<ArrayBuffer>;
  data: Uint8Array<ArrayBuffer>;
}

function readEnvelope(text: string): ParsedEnvelope {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new EnvelopeError("That is not valid JSON. Paste the complete JSON envelope produced by this tool.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new EnvelopeError("That JSON is not an AES envelope object.");
  }
  const env = parsed as Partial<Envelope>;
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
  if (!salt || !iv || !data) {
    throw new EnvelopeError("The envelope contains invalid Base64.");
  }
  if (salt.length !== SALT_BYTES) {
    throw new EnvelopeError(`The envelope salt must be ${SALT_BYTES} bytes.`);
  }
  if (iv.length !== IV_BYTES) {
    throw new EnvelopeError(`The envelope IV must be ${IV_BYTES} bytes.`);
  }
  if (data.length < GCM_TAG_BYTES) {
    throw new EnvelopeError("The envelope ciphertext is too short.");
  }
  return { iter: env.iter, salt, iv, data };
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}

export default function AesEncryption() {
  const [text, setText] = useState("Secret message 🔐");
  const [passphrase, setPassphrase] = useState("");
  const [iterations, setIterations] = useState(DEFAULT_ITERATIONS);
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const passphraseId = useId();
  const iterationsId = useId();
  const passphraseHintId = `${passphraseId}-hint`;
  const iterationsHintId = `${iterationsId}-hint`;

  const encrypt = async () => {
    if (!passphrase) {
      setError("Enter a passphrase first.");
      setMessage("");
      return;
    }
    if (text.length > MAX_INPUT_CHARS) {
      setError(`Input is limited to ${MAX_INPUT_CHARS.toLocaleString()} characters — this is ${text.length.toLocaleString()}.`);
      setMessage("");
      return;
    }
    if (!globalThis.crypto?.subtle) {
      setError("Web Crypto is not available in this browser. Use a modern browser over HTTPS.");
      setMessage("");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    setOutput("");
    try {
      const plaintext = new TextEncoder().encode(text);
      const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
      const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
      const key = await deriveKey(passphrase, salt, iterations);
      const enc = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
      const envelope: Envelope = {
        v: 1,
        iter: iterations,
        salt: bytesToBase64(salt),
        iv: bytesToBase64(iv),
        data: bytesToBase64(new Uint8Array(enc)),
      };
      setOutput(JSON.stringify(envelope, null, 2));
      setMessage(`Encrypted ${formatBytes(plaintext.byteLength)} → ${formatBytes(enc.byteLength)} (AES-256-GCM).`);
    } catch {
      setError("Encryption failed. Check that Web Crypto is available and try again.");
    } finally {
      setBusy(false);
    }
  };

  const decrypt = async () => {
    if (!passphrase) {
      setError("Enter the passphrase used to encrypt this envelope.");
      setMessage("");
      return;
    }
    if (text.length > MAX_INPUT_CHARS) {
      setError(`Input is limited to ${MAX_INPUT_CHARS.toLocaleString()} characters — this is ${text.length.toLocaleString()}.`);
      setMessage("");
      return;
    }
    if (!globalThis.crypto?.subtle) {
      setError("Web Crypto is not available in this browser. Use a modern browser over HTTPS.");
      setMessage("");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    setOutput("");
    try {
      const env = readEnvelope(text);
      const key = await deriveKey(passphrase, env.salt, env.iter);
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: env.iv }, key, env.data);
      let decoded: string;
      try {
        decoded = new TextDecoder("utf-8", { fatal: true }).decode(plain);
      } catch {
        throw new EnvelopeError("The envelope decrypted, but its plaintext is not valid UTF-8 text.");
      }
      setOutput(decoded);
      setMessage("Decrypted successfully.");
    } catch (e) {
      setError(e instanceof EnvelopeError ? e.message : "Could not decrypt — the passphrase is wrong or the envelope was modified.");
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (next: "encrypt" | "decrypt") => {
    setMode(next);
    setOutput("");
    setMessage("");
    setError("");
  };

  const useOutputAsInput = () => {
    if (!output) return;
    setText(output);
    setMode((m) => (m === "encrypt" ? "decrypt" : "encrypt"));
    setOutput("");
    setMessage("");
    setError("");
  };

  const clear = () => {
    setText("");
    setPassphrase("");
    setOutput("");
    setMessage("");
    setError("");
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-wrap items-center gap-2">
        <Lock className="w-4 h-4 text-rose-600" aria-hidden="true" />
        <div role="group" aria-label="Encrypt or decrypt mode" className="flex rounded-lg border border-slate-200 bg-white p-1">
          {(["encrypt", "decrypt"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              disabled={busy}
              onClick={() => switchMode(m)}
              className={`flex min-h-11 items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${mode === m ? "bg-rose-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              {m === "encrypt" ? <Lock className="w-3.5 h-3.5" aria-hidden="true" /> : <Unlock className="w-3.5 h-3.5" aria-hidden="true" />}
              {m === "encrypt" ? "Encrypt" : "Decrypt"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <StyledTextarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          disabled={busy}
          aria-label={mode === "encrypt" ? "Text to encrypt" : "JSON envelope to decrypt"}
          placeholder={mode === "encrypt" ? "Message to encrypt…" : "Paste the complete JSON envelope…"}
        />
        <p className="mt-1 text-xs text-slate-500">
          {text.length.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()} characters
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={passphraseId} className="text-xs font-medium text-slate-500 block mb-1.5">
            Passphrase
          </label>
          <input
            id={passphraseId}
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Passphrase (PBKDF2 → AES-256-GCM)"
            autoComplete="new-password"
            spellCheck={false}
            disabled={busy}
            aria-describedby={passphraseHintId}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-60"
          />
          <p id={passphraseHintId} className="mt-1 text-xs text-slate-500">
            Use a long, unique passphrase — there is no recovery.
          </p>
        </div>
        {mode === "encrypt" ? (
          <div>
            <label htmlFor={iterationsId} className="text-xs font-medium text-slate-500 block mb-1.5">
              PBKDF2 iterations: {iterations.toLocaleString()}
            </label>
            <input
              id={iterationsId}
              type="range"
              min={MIN_ITERATIONS}
              max={MAX_ITERATIONS}
              step={10000}
              value={iterations}
              onChange={(e) => setIterations(Number(e.target.value))}
              disabled={busy}
              aria-describedby={iterationsHintId}
              className="w-full accent-rose-600 disabled:opacity-60"
            />
            <p id={iterationsHintId} className="mt-1 text-xs text-slate-500">
              Higher counts slow passphrase guessing and encryption. The value is stored in the envelope.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1.5">PBKDF2 iterations</p>
            <p className="text-sm text-slate-700">Read from the envelope — no setting to match.</p>
            <p className="mt-1 text-xs text-slate-500">
              The envelope&apos;s count must be between {MIN_ITERATIONS.toLocaleString()} and {MAX_ITERATIONS.toLocaleString()}.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" disabled={busy} onClick={() => void (mode === "encrypt" ? encrypt() : decrypt())}>
          {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {busy ? "Working…" : mode === "encrypt" ? "Encrypt" : "Decrypt"}
        </Button>
        <Button type="button" variant="secondary" disabled={busy || !output} onClick={useOutputAsInput}>
          <ArrowDownUp className="w-4 h-4" aria-hidden="true" /> Use as input
        </Button>
        <Button type="button" variant="secondary" disabled={busy || (!text && !passphrase && !output && !message && !error)} onClick={clear}>
          Clear
        </Button>
        <CopyButton
          text={output}
          ariaLabel={mode === "encrypt" ? "Copy encrypted envelope" : "Copy decrypted text"}
          disabled={!output || busy}
        />
      </div>

      <textarea
        readOnly
        value={output}
        rows={8}
        tabIndex={-1}
        aria-label={mode === "encrypt" ? "Encrypted JSON envelope" : "Decrypted text"}
        placeholder={mode === "encrypt" ? "Your encrypted envelope appears here…" : "Decrypted text appears here…"}
        className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-mono break-all focus:outline-none resize-y"
      />

      {message && (
        <div role="status" aria-live="polite" className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 text-sm">
          {message}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}
      <p className="text-xs text-slate-500">
        AES-256-GCM with a random salt and IV, encrypted entirely in your browser. The envelope stores its salt, IV, and
        iteration count, so the same passphrase decrypts it in this tool on any device. Input is capped at{" "}
        {MAX_INPUT_CHARS.toLocaleString()} characters.
      </p>
    </div>
  );
}
