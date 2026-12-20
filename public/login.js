import { $, api, erro } from "./api.js";
const form = $("form");
let cadastro = false;
$("#trocar").onclick = () => {
  cadastro = !cadastro;
  $("#erro").hidden = true;
  $("label").hidden = !cadastro;
  form.elements.nome.required = cadastro;
  form.elements.senha.autocomplete = cadastro
    ? "new-password"
    : "current-password";
  form.elements.senha.placeholder = cadastro ? "Mínimo de 8 caracteres" : "";
  $("h1").textContent = $("form button").textContent = cadastro
    ? "Criar conta"
    : "Entrar";
  $("#trocar").textContent = cadastro ? "Já tenho conta" : "Criar uma conta";
};
form.onsubmit = async (ev) => {
  ev.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  $("form button").disabled = $("#trocar").disabled = true;
  try {
    if (cadastro) await api("/api/auth/cadastro", "POST", dados);
    await api("/api/auth/login", "POST", { ...dados, web: true });
    const id = new URLSearchParams(location.search).get("equipamento");
    location.replace(/^\d+$/.test(id) ? "/equipamento/" + id : "/");
  } catch (e) {
    erro(e);
  } finally {
    $("form button").disabled = $("#trocar").disabled = false;
  }
};
