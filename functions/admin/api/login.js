import { createSessionToken } from "../../_shared/admin-auth.js";

export async function onRequestPost({ request, env }) {
  const user = env.ADMIN_USER;
  const password = env.ADMIN_PASSWORD;
  const secret = env.ADMIN_SESSION_SECRET;
  if (!user || !password || !secret) {
    return Response.json({ error: "La autenticación administrativa no está configurada." }, { status: 503 });
  }

  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Datos inválidos." }, { status: 400 });
  }

  if (body?.user !== user || body?.password !== password) {
    return Response.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
  }

  const token = await createSessionToken(secret);
  const headers = new Headers({ "Content-Type": "application/json" });
  headers.append("Set-Cookie", `ohlala_admin=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);
  return new Response(JSON.stringify({ ok: true }), { headers });
}
