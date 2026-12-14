export async function hmacSecret(secret, value) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function createSessionToken(secret) {
  const payload = JSON.stringify({ role: "admin", expires: Date.now() + 8 * 60 * 60 * 1000 });
  const encoded = btoa(payload);
  return `${encoded}.${await hmacSecret(secret, encoded)}`;
}

export async function validSessionToken(token, secret) {
  if (!token) return false;
  const separator = token.lastIndexOf(".");
  if (separator < 1) return false;
  const encoded = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = await hmacSecret(secret, encoded);
  if (signature !== expected) return false;
  try {
    const payload = JSON.parse(atob(encoded));
    return payload.role === "admin" && Number(payload.expires) > Date.now();
  } catch {
    return false;
  }
}
