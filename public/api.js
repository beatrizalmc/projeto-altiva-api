export const $ = (s) => document.querySelector(s);
export const url = "/api/equipamentos";
export const moeda = (n) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const foto = (i) =>
  i
    ? "/images/produto" + i + ([4, 7, 8].includes(i) ? ".webp" : ".jpg")
    : "/images/logo.svg";
export const dias = (n) => n + (n === 1 ? " dia" : " dias");
export function retirada(e) {
  if (!e.unidadesDisponiveis) return "Sem estoque";
  const data = new Date(e.dataDisponivel + "T00:00:00");
  return data <= new Date()
    ? "Retirada hoje"
    : "A partir de " + data.toLocaleDateString("pt-BR");
}
export async function api(path, method = "GET", body) {
  const r = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.status === 204) return;
  const data = await r.json();
  if (!r.ok) throw Error(data.erro || "Falha na solicitação");
  return data;
}
export function erro(e) {
  $("#erro").hidden = false;
  $("#erro").textContent =
    e instanceof TypeError
      ? "Não foi possível conectar. Recarregue a página."
      : e.message;
}
export const sessao = api("/api/sessao")
  .then((s) => {
    $("#entrar").hidden = s.autenticado;
    $("#sair").hidden = !s.autenticado;
    $("#admin").hidden = !s.admin;
    return s;
  })
  .catch(erro);
$("#sair").onclick = async () => {
  try {
    await api("/api/auth/logout", "POST");
    location.replace("/");
  } catch (e) {
    erro(e);
  }
};
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
