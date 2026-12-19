// R15: adaptador do Supabase (leitura da mesa pelo jogador, sala autenticada e assinaturas).
// Rode na raiz: node tests/adaptador_r15.cjs
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b)); // objetos vêm de outro contexto do vm
const src = fs.readFileSync("supabase-client.js", "utf8");
const log = [], channels = [];
let rpcMissing = new Set(), userId = "A";
function q(table) {
  const st = { table, filters: [] };
  const api = {
    select() { return api; }, eq(k, v) { st.filters.push([k, v]); return api; }, in() { return api; }, like() { return api; },
    maybeSingle: async () => { log.push(["select", table, st.filters]); return { data: table === "campaigns" ? { data: { nome: "direto" } } : null, error: null }; },
    upsert: async () => ({ error: null }), delete() { return api; },
    then(res) { res({ data: [], error: null }); },
  };
  return api;
}
const client = {
  auth: { getSession: async () => ({ data: { session: { user: { id: userId }, access_token: "tk" } }, error: null }), onAuthStateChange() {} },
  from: (t) => q(t),
  rpc: async (name, args) => {
    log.push(["rpc", name, args]);
    if (rpcMissing.has(name)) return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
    if (name === "get_campaign") return { data: { nome: "via rpc" }, error: null };
    return { data: null, error: null };
  },
  channel(topic, opts) {
    const ch = { topic, opts, handlers: [], sent: [],
      on(type, filter, cb) { ch.handlers.push({ type, filter, cb }); return ch; },
      subscribe(cb) { setTimeout(() => cb("SUBSCRIBED"), 0); return ch; },
      send(m) { ch.sent.push(m); return Promise.resolve("ok"); },
      track: async () => {}, presenceState: () => ({}) };
    channels.push(ch); return ch;
  },
  removeChannel: async () => {},
};
const window = { supabase: { createClient: () => client }, crypto: { randomUUID: () => "tab1" } };
const document = { readyState: "complete", getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), head: { appendChild() {} }, body: { appendChild() {} }, addEventListener() {} };
const sandbox = { window, document, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, location: { reload() {} }, crypto: window.crypto, console, setTimeout, clearTimeout, setInterval, clearInterval, structuredClone,
  fetch: async () => ({ ok: true, json: async () => ({ url: "https://x.supabase.co", anonKey: "anon" }) }) };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
(async () => {
  const db = await window.claude.use("db");
  // Jogador lê a mesa do mestre M pela função que esconde dados
  let snap = await db.doc("mestres/M/mesas/ABC123").get();
  assert.equal(snap.data().nome, "via rpc");
  same(log.at(-1), ["rpc", "get_campaign", { p_owner: "M", p_code: "ABC123" }]);
  // Banco sem a migração: cai na leitura antiga
  rpcMissing.add("get_campaign");
  snap = await db.doc("mestres/M/mesas/ABC123").get();
  assert.equal(snap.data().nome, "direto");
  rpcMissing.delete("get_campaign");
  // Mestre lê a própria mesa direto
  snap = await db.doc("mestres/A/mesas/ABC123").get();
  assert.equal(snap.data().nome, "direto");
  // Assinatura: jogador usa o canal sync:, mestre usa postgres_changes filtrado
  const stop1 = db.doc("mestres/M/mesas/ABC123").onSnapshot(() => {});
  const c1 = channels.at(-1);
  assert.equal(c1.topic, "sync:ABC123"); assert.equal(c1.opts.config.private, true);
  const stop2 = db.doc("mestres/A/mesas/ABC123").onSnapshot(() => {});
  const c2 = channels.at(-1);
  assert.equal(c2.handlers[0].filter.filter, "invite_code=eq.ABC123");
  stop1(); stop2();
  // Uma busca por vez, sem perder aviso que chega no meio
  let calls = 0, release;
  const gate = new Promise((r) => (release = r));
  const orig = client.rpc;
  client.rpc = async (n, a) => { if (n === "get_campaign") { calls++; if (calls === 1) await gate; return { data: { n: calls }, error: null }; } return orig(n, a); };
  const seen = [];
  const stop3 = db.doc("mestres/M/mesas/ABC123").onSnapshot((s) => seen.push(s.data().n));
  const c3 = channels.at(-1);
  const bump = c3.handlers[0].cb;
  bump(); bump();
  release();
  await new Promise((r) => setTimeout(r, 20));
  same(seen, [1, 2]);
  stop3(); client.rpc = orig;
  // Sala: envio carimbado pelo servidor
  const roomApi = await window.claude.use("room");
  const room = await roomApi.join("mesa-ABC123");
  await room.emit("pedido", { op: "dano" });
  same(log.at(-1), ["rpc", "room_send", { p_topic: "mesa-ABC123", p_event: "pedido", p_payload: { tab: "tab1", data: { op: "dano" } } }]);
  // Jogador só aceita estado e fim de pedido vindos do mestre
  const ch = channels.at(-1), got = [];
  room.on("fx", (e) => got.push(["fx", e.by, e.mestre])); room.on("pedido-fim", (e) => got.push(["fim", e.by]));
  const fire = (event, payload) => ch.handlers.filter((h) => h.type === "broadcast" && h.filter.event === event).forEach((h) => h.cb({ payload }));
  fire("fx", { by: "B", mestre: false, data: { st: { r: 1 } } });
  fire("fx", { by: "B", mestre: false, data: { txt: "dado" } });
  fire("fx", { by: "M", mestre: true, data: { st: { r: 1 } } });
  fire("pedido-fim", { by: "B", mestre: false, data: { pid: 1 } });
  fire("pedido-fim", { by: "M", mestre: true, data: { pid: 1 } });
  same(got, [["fx", "B", false], ["fx", "M", true], ["fim", "M"]]);
  // Sem a migração: volta ao envio direto
  rpcMissing.add("room_send");
  await room.emit("fx", { txt: "x" });
  assert.equal(ch.sent.length, 1);
  console.log("Adaptador R15 OK");
})().catch((e) => { console.error(e); process.exit(1); });
