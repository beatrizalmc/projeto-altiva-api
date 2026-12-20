import { $, api, url, erro, foto, dias, moeda, retirada } from "./api.js";
api(url + "/" + location.pathname.split("/")[2])
  .then((e) => {
    $("#item").hidden = false;
    $(".detalhe img").src = foto(e.imagem);
    $("small").textContent = e.categoria + " · " + e.nivel;
    $("h1").textContent = e.nome;
    document.title = e.nome + " | Altiva";
    $(".detalhe img").alt = e.imagem ? e.nome : "Sem foto";
    $("#informacoes").hidden = false;
    $("#descricao").textContent =
      [e.descricao?.trim(), e.complemento].filter(Boolean).join(" ") ||
      "Descrição ainda não cadastrada.";
    mostrarAvaliacoes(e.avaliacoes);
    $("#estoque").textContent =
      retirada(e) + " · Unidades disponíveis: " + e.unidadesDisponiveis;
    $("h2").textContent = moeda(e.precoDiaria) + " / dia";
    const input = $("input");
    input.min = input.value = e.periodoMinimo;
    input.disabled = !e.unidadesDisponiveis;
    $("#minimo").textContent = "Período mínimo de " + dias(e.periodoMinimo);
    input.oninput = () => {
      $("#item strong").textContent = input.disabled
        ? "Indisponível"
        : input.validity.valid
          ? "Total estimado: " + moeda(input.valueAsNumber * e.precoDiaria)
          : "Confira a quantidade de dias.";
    };
    input.oninput();
  })
  .catch(erro);

function mostrarAvaliacoes(lista) {
  if (!lista.length) {
    $("#aviso").textContent = "Este produto ainda não tem avaliações.";
    return;
  }
  const media = lista.reduce((soma, a) => soma + a.nota, 0) / lista.length;
  $("#nota").textContent =
    "★ " +
    media.toFixed(1).replace(".", ",") +
    " · " +
    lista.length +
    " avaliações";
  $("#aviso").textContent = "Comentários fictícios para demonstração.";
  for (const { autor, nota, texto } of lista) {
    const card = document.createElement("article");
    const nome = document.createElement("strong");
    const estrelas = document.createElement("span");
    const comentario = document.createElement("p");
    nome.textContent = autor;
    estrelas.textContent = "★".repeat(nota) + "☆".repeat(5 - nota);
    estrelas.setAttribute("role", "img");
    estrelas.setAttribute("aria-label", nota + " de 5 estrelas");
    comentario.textContent = texto;
    card.append(nome, estrelas, comentario);
    $("#comentarios").append(card);
  }
}
