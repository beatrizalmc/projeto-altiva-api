const jwt = require("jsonwebtoken");
function identificar(req, res, next) {
  const header = req.headers.authorization;
  const token = header
    ? header.match(/^Bearer (\S+)$/)?.[1]
    : req.headers.cookie?.match(/(?:^|; *)aventura=([^;]+)/)?.[1];
  try {
    req.usuario = jwt.verify(token, req.app.locals.secret, {
      algorithms: ["HS256"],
    });
  } catch {
    req.usuario = null;
  }
  const demo =
    process.env.NODE_ENV !== "production" && process.env.DB_DRIVER !== "mysql";
  req.admin =
    !!req.usuario &&
    req.usuario.id === Number(process.env.ADMIN_ID || (demo ? 1 : 0));
  next();
}
function autenticar(req, res, next) {
  if (!req.usuario)
    return res.status(401).json({ erro: "Entre novamente para continuar." });
  if (!req.admin)
    return res
      .status(403)
      .json({ erro: "Apenas administradores podem alterar o catálogo." });
  next();
}
module.exports = autenticar;
module.exports.identificar = identificar;
