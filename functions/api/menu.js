
export async function onRequestGet({ env }) {
  const row = await env.DB
    .prepare("SELECT data, updated_at FROM menu WHERE id = ?")
    .bind("main")
    .first();

  if (!row) {
    return Response.json({ menu: null, source: "starter" });
  }

  try {
    return Response.json({
      menu: JSON.parse(row.data),
      updatedAt: row.updated_at
    });
  } catch {
    return new Response("La carta guardada no tiene un formato válido.", {
      status: 500
    });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    if (!body.menu || typeof body.menu !== "object") {
      return Response.json({ error: "Menú inválido." }, { status: 400 });
    }

    const data = JSON.stringify(body.menu);

    await env.DB.prepare(`
      INSERT INTO menu (id, data, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        data = excluded.data,
        updated_at = CURRENT_TIMESTAMP
    `).bind("main", data).run();

    return Response.json({ success: true });
  } catch {
    return Response.json({
      error: "No se pudo guardar el menú."
    }, { status: 500 });
  }
}
