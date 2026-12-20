module.exports = function validar(req, res, next) {
  const e = req.body || {};
  const texto = (v, n) => typeof v === "string" && v.trim() && v.length <= n;
  const inteiro = (v, min) =>
    Number.isInteger(v) && v >= min && v <= 2147483647;
  function erro(erro) {
    return res.status(400).json({ erro });
  }
  if (!texto(e.nome, 150) || !texto(e.categoria, 100) || !texto(e.nivel, 50))
    return erro("Confira nome, categoria e nível.");
  e.descricao ??= "";
  e.imagem ??= 0;
  if (typeof e.descricao !== "string" || !inteiro(e.imagem, 0) || e.imagem > 8)
    return erro("Confira a descrição e a foto.");
  if (
    !Number.isFinite(e.precoDiaria) ||
    e.precoDiaria <= 0 ||
    e.precoDiaria >= 1e8 ||
    Number(e.precoDiaria.toFixed(2)) !== e.precoDiaria
  )
    return erro("Informe uma diária positiva com até duas casas decimais.");
  if (!inteiro(e.periodoMinimo, 1) || !inteiro(e.unidadesDisponiveis, 0))
    return erro("Confira o período e o estoque.");
  const data = e.dataDisponivel;
  if (
    typeof data !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(data) ||
    data < "1000-01-01" ||
    isNaN(Date.parse(data)) ||
    new Date(data).toISOString().slice(0, 10) !== data
  )
    return erro("Data de retirada inválida.");
  for (const k of ["nome", "categoria", "nivel"]) e[k] = e[k].trim();
  next();
};
