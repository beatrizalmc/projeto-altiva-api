const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
Object.assign(process.env, {
  DB_DRIVER: "sqlite",
  SQLITE_PATH: ":memory:",
  ADMIN_ID: "1",
  NODE_ENV: "test",
});
const app = require("../server");
let server, base, token;
const conta = { nome: "Teste", email: "user@example.org", senha: "teste1234" };
const url = "/api/equipamentos";
async function request(method, path, status, body, bearer) {
  const headers = { "Content-Type": "application/json" };
  if (bearer) headers.Authorization = "Bearer " + bearer;
  const response = await fetch(base + path, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  assert.equal(response.status, status, path);
  if (status !== 204) return response.json();
}
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await require("node:events").once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
  await request("POST", "/api/auth/cadastro", 201, conta);
  token = (await request("POST", "/api/auth/login", 200, conta)).token;
});
after(() => server?.close());
test("Catálogo, ID inválido e item ausente", async () => {
  assert.equal((await request("GET", url, 200)).length, 8);
  await request("GET", url + "/abc", 400);
  await request("GET", url + "/999", 404);
});
test("Credenciais e duplicidade", async () => {
  await request("POST", "/api/auth/login", 401, {
    ...conta,
    senha: "incorreta",
  });
  await request("POST", "/api/auth/cadastro", 409, conta);
});
test("Escrita exige administrador", async () => {
  await request("DELETE", url + "/1", 401);
  const outra = { ...conta, email: "outro@example.org" };
  await request("POST", "/api/auth/cadastro", 201, outra);
  const cliente = await request("POST", "/api/auth/login", 200, outra);
  await request("DELETE", url + "/1", 403, undefined, cliente.token);
});
test("Validação no cadastro e na edição", async () => {
  const e = await request("GET", url + "/1", 200);
  await request(
    "POST",
    url,
    400,
    { ...e, dataDisponivel: "2026-02-30" },
    token,
  );
  await request("PUT", url + "/1", 400, { ...e, precoDiaria: -1 }, token);
});
test("Ciclo de vida do equipamento", async () => {
  const e = await request("GET", url + "/1", 200);
  const { id } = await request("POST", url, 201, e, token);
  const path = url + "/" + id;
  await request("PUT", path, 200, { ...e, nome: "Nova barraca" }, token);
  assert.equal((await request("GET", path, 200)).nome, "Nova barraca");
  await request("DELETE", path, 204, undefined, token);
  await request("GET", path, 404);
});
test("Detalhes dos oito produtos de demonstração", async () => {
  for (let id = 1; id <= 8; id++) {
    const item = await request("GET", url + "/" + id, 200);
    assert.ok(item.complemento.length > 0);
    assert.equal(item.avaliacoes.length, 2);
  }
});
