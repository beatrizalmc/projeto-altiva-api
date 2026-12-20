import { $, api, url, erro, foto, dias, moeda, retirada } from "./api.js";
api(url + "/" + location.pathname.split("/")[2])
  .then((e) => {
    $("#item").hidden = false;
    $(".detalhe img").src = foto(e.imagem);
    $("small").textContent = e.categoria + " · " + e.nivel;
    $("h1").textContent = e.nome;
    $("#descricao").textContent = e.descricao;
    $("#estoque").textContent =
      retirada(e) + " · Unidades disponíveis: " + e.unidadesDisponiveis;
    $("h2").textContent = moeda(e.precoDiaria) + " / dia";
    const input = $("input");
    input.min = input.value = e.periodoMinimo;
    input.disabled = !e.unidadesDisponiveis;
    $("#minimo").textContent = "Período mínimo de " + dias(e.periodoMinimo);
    input.oninput = () => {
      $("strong").textContent = input.disabled
        ? "Indisponível"
        : input.validity.valid
          ? "Total estimado: " + moeda(input.valueAsNumber * e.precoDiaria)
          : "Confira a quantidade de dias.";
    };
    input.oninput();
  })
  .catch(erro);
