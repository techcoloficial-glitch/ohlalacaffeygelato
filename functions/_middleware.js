import { validSessionToken } from "./_shared/admin-auth.js";

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const isAdminPage = url.pathname === "/admin" || url.pathname.startsWith("/admin/");
  const isAdminApi = url.pathname === "/admin/api/menu";
  const isLogin = url.pathname === "/admin/login.html" || url.pathname === "/admin/api/login" || url.pathname === "/admin/api/logout";

  if (!isAdminPage && !isAdminApi) return context.next();
  if (isLogin) return context.next();

  const accessUser = context.request.headers.get("Cf-Access-Authenticated-User-Email");
  const accessJwt = context.request.headers.get("Cf-Access-Jwt-Assertion");
  if (accessUser || accessJwt) return context.next();

  const secret = context.env.ADMIN_SESSION_SECRET;
  if (!secret) return new Response("La autenticación administrativa no está configurada.", { status: 503 });

  const cookies = context.request.headers.get("Cookie") || "";
  const session = cookies.split(";").map((item) => item.trim()).find((item) => item.startsWith("ohlala_admin="));
  const token = session ? decodeURIComponent(session.slice("ohlala_admin=".length)) : "";

  if (await validSessionToken(token, secret)) return context.next();

  if (isAdminApi) return new Response("Sesión administrativa requerida.", { status: 401 });
  return Response.redirect(`${url.origin}/admin/login.html?next=${encodeURIComponent(url.pathname + url.search)}`, 302);
}
