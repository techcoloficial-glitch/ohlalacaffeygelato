export async function onRequestGet({ env }) {
  const row = await env.DB.prepare("SELECT data FROM menu WHERE id = ?").bind("main").first();
  if (!row) return Response.json({ menu: null, source: "starter" });
  try { return Response.json({ menu: JSON.parse(row.data), updatedAt: row.updated_at }); }
  catch { return new Response("La carta guardada no tiene un formato válido.", { status: 500 }); }
}
