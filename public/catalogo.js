import { $, api, url, erro, foto, retirada, dias, moeda } from "./api.js";
const normalizar = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
async function carregar() {
  const dados = await api(url);
  let categoria = null;
  for (const nome of [null, ...new Set(dados.map((e) => e.categoria))]) {
    const b = document.createElement("button");
    b.textContent = nome || "Todos";
    b.setAttribute("aria-pressed", nome === null);
    b.onclick = () => {
      categoria = nome;
      $("#filtros [aria-pressed=true]").setAttribute("aria-pressed", false);
      b.setAttribute("aria-pressed", true);
      renderizar();
    };
    $("#filtros").append(b);
  }
  function renderizar() {
    const busca = normalizar($("#busca").value.trim());
    const itens = dados.filter(
      (e) =>
        (!categoria || e.categoria === categoria) &&
        normalizar(e.nome + " " + e.categoria).includes(busca),
    );
    itens.sort(
      (a, b) => Number($("#ordem").value) * (a.precoDiaria - b.precoDiaria),
    );
    $("#total").textContent = itens.length
      ? itens.length + (itens.length === 1 ? " equipamento" : " equipamentos")
      : "Nenhum equipamento encontrado.";
    $("#lista").replaceChildren();
    for (const e of itens) {
      const a = $("template").content.firstElementChild.cloneNode(true);
      a.href = "/equipamento/" + e.id;
      a.querySelector("img").src = foto(e.imagem);
      a.querySelector("small").textContent = e.categoria;
      a.querySelector("h3").textContent = e.nome;
      a.querySelector("p").textContent =
        retirada(e) + " · Mín. " + dias(e.periodoMinimo);
      a.querySelector("strong").textContent = moeda(e.precoDiaria);
      $("#lista").append(a);
    }
  }
  $("#busca").oninput = $("#ordem").onchange = renderizar;
  renderizar();
}
carregar().catch((e) => {
  $("#total").textContent = "";
  erro(e);
});
