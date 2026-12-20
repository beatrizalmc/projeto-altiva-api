require("dotenv").config({ quiet: true });
const express = require("express");
const app = express();
const prod = process.env.NODE_ENV === "production";
if (
  prod &&
  (!process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    !process.env.DB_DRIVER)
)
  throw Error("Configure JWT_SECRET e DB_DRIVER");
if (!["mysql", "sqlite", undefined].includes(process.env.DB_DRIVER))
  throw Error("DB_DRIVER inválido");
app.locals.secret =
  process.env.JWT_SECRET || require("node:crypto").randomBytes(48);
app.use(express.static(__dirname + "/public"));
app.use(express.json({ limit: "32kb" }));
app.get("/login", (req, res) => res.sendFile(__dirname + "/public/login.html"));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method !== "GET" && req.headers["sec-fetch-site"] === "cross-site")
    return res.status(403).json({ erro: "Origem inválida" });
  next();
});
app.use(require("./src/middlewares/autenticar").identificar);
app.get("/equipamento/:id", (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!req.usuario)
    return res.redirect(
      "/login?equipamento=" + encodeURIComponent(req.params.id),
    );
  res.sendFile(__dirname + "/protected/equipamento.html");
});
app.get("/api/sessao", (req, res) =>
  res.json({
    autenticado: !!req.usuario,
    admin: req.admin,
    nome: req.usuario?.nome,
  }),
);
app.post("/api/auth/logout", (req, res) =>
  res.clearCookie("aventura").status(204).end(),
);
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/equipamentos", require("./src/routes/equipamentoRoutes"));
app.use((req, res) => res.status(404).json({ erro: "Página não encontrada" }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err.message);
  res
    .status(status)
    .json({ erro: status === 500 ? "Falha interna" : "Requisição inválida" });
});
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, prod ? "0.0.0.0" : "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + port),
  );
}
module.exports = app;
