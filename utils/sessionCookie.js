export const SESSION_COOKIE_NAME = "tamu_session";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getSigningKey() {
  const secret = process.env.SESSION_SECRET || process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!secret) {
    return null;
  }
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Sign a session payload into a compact HMAC-SHA256 token.
 */
export async function signSession(payload) {
  const key = await getSigningKey();
  if (!key) {
    throw new Error("Missing SESSION_SECRET or NEXT_PUBLIC_FIREBASE_API_KEY for session signing");
  }
  const data = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return `${data}.${toBase64Url(new Uint8Array(sig))}`;
}

/**
 * Verify a signed session token and return its payload if valid and unexpired.
 */
export async function verifySession(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, sig] = parts;
  const key = await getSigningKey();
  if (!key) return null;

  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(sig),
      encoder.encode(data)
    );
    if (!valid) return null;

    const payload = JSON.parse(decoder.decode(fromBase64Url(data)));
    if (!payload || typeof payload.exp !== "number" || payload.exp <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

