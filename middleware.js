// (Dec 11) Vault gate (also covers notes/*, the internal review notes page-notes.js loads). vault.html holds sections taken off live pages; it needs the password set as VAULT_PASSWORD
// in Vercel (Project -> Settings -> Environment Variables). No variable set = nobody gets in.
export const config = { matcher: ["/vault", "/vault.html", "/archive/:path*", "/notes/:path*"] };

const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("avoca-vault:" + s)))]
  .map((b) => b.toString(16).padStart(2, "0")).join("");

export default async function middleware(req) {
  const pw = process.env.VAULT_PASSWORD;
  const url = new URL(req.url);
  if (url.pathname.startsWith("/archive/")) return new Response("Not found", { status: 404 }); // raw fragments never served
  const got = (req.headers.get("cookie") || "").match(/(?:^|;\s*)avoca_vault=([a-f0-9]{64})/);
  if (pw && got && got[1] === (await sha(pw))) return; // let the static page through
  if (url.pathname.startsWith("/notes/")) return new Response("Not found", { status: 404 }); // the notes panel just stays hidden
  return Response.redirect(new URL("/password?next=/vault", url), 302);
}
