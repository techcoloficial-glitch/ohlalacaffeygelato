export async function onRequestPut({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return new Response("JSON inválido.", { status: 400 }); }
  if (!body || !Array.isArray(body.menu)) return new Response("Falta el arreglo menu.", { status: 400 });
  const data = JSON.stringify(body.menu);
  if (data.length > 1_500_000) return new Response("La carta es demasiado grande. Usa imágenes optimizadas alojadas en /imagenes.", { status: 413 });
  await env.DB.prepare(`INSERT INTO menu (id, data, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = datetime('now')`).bind("main", data).run();
  return Response.json({ ok: true, menu: body.menu });
}
