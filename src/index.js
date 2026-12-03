// GTM Bridge, one-click edition.
// The engine itself is src/engine.js. This wrapper fills in the three settings a fresh deploy has not got yet,
// so a new owner only has to choose a setup code:
//   PUBLIC_URL  the worker's own address, read from the first request and remembered
//   MASTER_KEY  the key that encrypts your API keys in the database, made once on first start and kept in KV
//   SETUP_CODE  required: you choose it at deploy time. Nothing works until it is set.
import engine from "./engine.js";

const KV_MASTER = "gtm:master_key";
const KV_URL = "gtm:public_url";
let cached = null;

const b64 = (bytes) => btoa(String.fromCharCode(...bytes));

async function settings(env, req) {
  if (cached && (cached.PUBLIC_URL || !req)) return cached;
  let master = env.MASTER_KEY || (await env.OAUTH_KV.get(KV_MASTER));
  if (!master) {
    master = b64(crypto.getRandomValues(new Uint8Array(32)));
    await env.OAUTH_KV.put(KV_MASTER, master);
  }
  let url = env.PUBLIC_URL || "";
  if (!url && req) {
    url = new URL(req.url).origin;
    if ((await env.OAUTH_KV.get(KV_URL)) !== url) await env.OAUTH_KV.put(KV_URL, url);
  }
  if (!url) url = (await env.OAUTH_KV.get(KV_URL)) || "";
  cached = { MASTER_KEY: master, PUBLIC_URL: url.replace(/\/$/, "") };
  return cached;
}

const needsCode = () =>
  new Response(
    "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>GTM Bridge</title>" +
      "<body style='font:16px/1.5 system-ui;max-width:560px;margin:60px auto;padding:0 16px'>" +
      "<h1>Almost there</h1><p>This engine has no setup code yet. In Cloudflare, open Workers, then this worker, then Settings, then Variables and Secrets. " +
      "Add a secret named <b>SETUP_CODE</b> with a code only you know, and deploy. Then reload this page.</p>",
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );

export default {
  async fetch(req, env, ctx) {
    if (!env.SETUP_CODE || String(env.SETUP_CODE).trim().length < 6) return needsCode();
    const s = await settings(env, req);
    return engine.fetch(req, { ...env, ...s }, ctx);
  },
  async scheduled(ev, env, ctx) {
    if (!env.SETUP_CODE) return;
    const s = await settings(env, null);
    return engine.scheduled(ev, { ...env, ...s }, ctx);
  },
};
