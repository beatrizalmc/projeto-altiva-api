import { $, api, url, sessao, erro, moeda } from "./api.js";
const form = $("form"),
  modal = $("dialog"),
  status = $("[role=status]");
let id;
function editar(e) {
  id = e?.id;
  form.reset();
  $("dialog h2").textContent = id ? "Editar equipamento" : "Novo equipamento";
  $("dialog [role=alert]").textContent = "";
  if (e)
    for (const campo of form.elements)
      if (campo.name) campo.value = e[campo.name] ?? "";
  modal.showModal();
}
$("#novo").onclick = () => editar();
$(".link").onclick = () => modal.close();
form.onsubmit = async (ev) => {
  ev.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  for (const k of [
    "precoDiaria",
    "periodoMinimo",
    "unidadesDisponiveis",
    "imagem",
  ])
    dados[k] = Number(dados[k]);
  const botao = $("form button:last-child");
  botao.disabled = true;
  try {
    await api(id ? url + "/" + id : url, id ? "PUT" : "POST", dados);
    modal.close();
    status.textContent = "Equipamento salvo.";
    await carregar().catch(erro);
  } catch (e) {
    $("dialog [role=alert]").textContent = e.message;
  } finally {
    botao.disabled = false;
  }
};
async function carregar() {
  const lista = await api(url);
  $("#lista").replaceChildren();
  if (!lista.length) $("#lista").textContent = "Catálogo vazio.";
  for (const e of lista) {
    const linha = document.createElement("div");
    linha.className = "linha";
    const nome = document.createElement("strong"),
      editarBtn = document.createElement("button"),
      excluir = document.createElement("button");
    nome.textContent =
      e.nome +
      " · " +
      moeda(e.precoDiaria) +
      " / dia · Estoque: " +
      e.unidadesDisponiveis;
    editarBtn.textContent = "Editar";
    editarBtn.onclick = () => editar(e);
    excluir.textContent = "Excluir";
    excluir.className = "link";
    excluir.onclick = async () => {
      if (!confirm("Excluir " + e.nome + "?")) return;
      try {
        await api(url + "/" + e.id, "DELETE");
        status.textContent = "Equipamento excluído.";
        await carregar();
      } catch (e) {
        erro(e);
      }
    };
    linha.append(nome, editarBtn, excluir);
    $("#lista").append(linha);
  }
}
// acesso
sessao
  .then((s) => {
    if (!s) return;
    if (!s.autenticado) return location.replace("/login");
    if (!s.admin) return erro(Error("Acesso restrito à administração."));
    $("#painel").hidden = false;
    return carregar();
  })
  .catch(erro);
