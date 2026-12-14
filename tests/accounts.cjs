const fs = require("node:fs"),
  assert = require("node:assert/strict");
const src = fs.readFileSync("supabase-client.js", "utf8");
const window = {},
  mem = new Map(),
  localStorage = {
    getItem: (k) => mem.get(k) || null,
    setItem: (k, v) => mem.set(k, v),
    removeItem: (k) => mem.delete(k),
  },
  rows = [],
  state = {
    user: { id: "A" },
    client: {
      from: () => ({
        select: () => ({
          eq: (_, id) => ({ data: rows.filter((r) => r.owner_id === id) }),
        }),
        upsert: (r) => {
          rows.push(r);
          return {};
        },
      }),
    },
  },
  clone = structuredClone,
  requireUser = () => state.user,
  setAccountStatus = () => {};
const { saveCharacter, syncCharacters, localIndex } = eval(
  "(()=>{" +
    src.slice(
      src.indexOf("  window.orbKey ="),
      src.indexOf("  function setAccountStatus"),
    ) +
    ";return {saveCharacter,syncCharacters,localIndex}})()",
);
const { getCollection } = eval(
  "(()=>{" +
    src.slice(
      src.indexOf("  function snapshotCollection"),
      src.indexOf("  function parsePath"),
    ) +
    src.slice(
      src.indexOf("  async function getCollection"),
      src.indexOf("  function subscribeTable"),
    ) +
    ";return {getCollection}})()",
);
(async () => {
  await saveCharacter(
    "test",
    JSON.stringify({
      v: { Texto16: "Lua", HP: 120, SP: 35 },
      sup: { tipo: "dominio", efeito: "Cura 5" },
    }),
    { nome: "Lua" },
    { HP: 0, SP: "", Texto16: "" },
  );
  const sample = (await getCollection("fichas/A/p")).docs[0].data().vf;
  assert.deepEqual(
    [sample.HP, sample.SP, sample.Texto16, sample._dom.efeito],
    [120, 35, "Lua", "Cura 5"],
  );
  rows.pop();

  localStorage.setItem("perdedores_personagens_v1", '[{"id":"guest"}]');
  await syncCharacters();
  assert.equal(rows.length, 0);
  await saveCharacter(
    "a",
    '{"v":{"Texto16":"Fada"}}',
    { nome: "Fada", t: 1 },
    { HP: 180 },
  );
  await syncCharacters();
  assert.equal(localIndex()[0].id, "a");
  state.user.id = "B";
  await syncCharacters();
  assert.equal(localIndex().length, 0);
  assert.equal(rows.length, 1);
  state.user.id = "A";
  rows.pop();
  await syncCharacters();
  assert.equal(localIndex().length, 0);
  assert.equal(rows.length, 0);
  console.log("Contas A/B, visitante e exclusão remota OK");
})();
