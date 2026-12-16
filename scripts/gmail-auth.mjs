#!/usr/bin/env node
/* (Dec 15) One-time setup, run on Vivian's computer: she signs in with Google and allows "send email" (gmail.send only).
 * The resulting refresh token, plus the OAuth client id/secret, go straight into the prototype's Vercel project
 * (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN) without being printed. api/pe-lead.js then sends the PE
 * intro email from vivian@avoca.ai. No dependencies: Node 18+ and the Vercel CLI (npx vercel), logged in to the
 * esteban-suarezs-projects scope.
 *
 *   node gmail-auth.mjs            (asks for the OAuth client id and secret from Google Cloud)
 */
import http from "node:http";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import readline from "node:readline/promises";

const PROJECT = { projectId: "prj_pmAM66IV6Clh4wtxY9Udjp3f3xWz", orgId: "team_EmbYAW7fCpXFLMq79IkVQ0qp", projectName: "avoca-homepage-prototype" };
const SCOPE = "esteban-suarezs-projects";
const SENDER = "vivian@avoca.ai";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const clientId = (process.env.GMAIL_CLIENT_ID || (await rl.question("OAuth client ID: "))).trim();
const clientSecret = (process.env.GMAIL_CLIENT_SECRET || (await rl.question("OAuth client secret: "))).trim();
rl.close();
if (!clientId || !clientSecret) { console.error("Need both the client ID and the client secret."); process.exit(1); }

// 1. sign in: Google redirects back to a one-shot local server
const code = await new Promise((resolve, reject) => {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    if (u.pathname !== "/cb") { res.writeHead(404).end(); return; }
    const c = u.searchParams.get("code"), err = u.searchParams.get("error");
    res.writeHead(200, { "content-type": "text/html" }).end(c ? "<p style='font:16px sans-serif'>Done. You can close this tab and go back to the terminal.</p>" : `<p>Sign-in failed: ${err}</p>`);
    srv.close(); c ? resolve({ c, port: srv.port }) : reject(new Error(err || "no code"));
  });
  srv.listen(0, "127.0.0.1", () => {
    srv.port = srv.address().port;
    const url = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
      client_id: clientId, redirect_uri: `http://127.0.0.1:${srv.port}/cb`, response_type: "code",
      scope: "https://www.googleapis.com/auth/gmail.send", access_type: "offline", prompt: "consent", login_hint: SENDER,
    });
    console.log(`\nOpening Google sign-in. Sign in as ${SENDER} and click Allow.\nIf no browser opens, paste this link:\n${url}\n`);
    spawnSync("open", [url]);
  });
});

// 2. exchange the code for a refresh token
const tok = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ code: code.c, client_id: clientId, client_secret: clientSecret, redirect_uri: `http://127.0.0.1:${code.port}/cb`, grant_type: "authorization_code" }),
}).then((r) => r.json());
if (!tok.refresh_token) { console.error("Google didn't return a refresh token:", tok.error || tok); process.exit(1); }

// 3. store all three in Vercel (production), piped in so nothing is printed
const dir = mkdtempSync(join(tmpdir(), "avoca-gmail-")); mkdirSync(join(dir, ".vercel"));
writeFileSync(join(dir, ".vercel", "project.json"), JSON.stringify(PROJECT));
for (const [name, value] of [["GMAIL_CLIENT_ID", clientId], ["GMAIL_CLIENT_SECRET", clientSecret], ["GMAIL_REFRESH_TOKEN", tok.refresh_token]]) {
  spawnSync("npx", ["--yes", "vercel", "env", "rm", name, "production", "--yes", "--scope", SCOPE], { cwd: dir, stdio: "ignore" }); // replace if it exists
  execFileSync("npx", ["--yes", "vercel", "env", "add", name, "production", "--scope", SCOPE], { cwd: dir, input: value, stdio: ["pipe", "inherit", "inherit"] });
}
console.log(`\nSaved. The PE form's intro email will send from ${SENDER} after the next publish.`);
