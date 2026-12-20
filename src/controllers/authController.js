const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const usuarioModel = require("../models/usuarioModel");

// POST /api/auth/cadastro - cria um usuário novo com a senha em hash
function cadastrar(req, res) {
  let { nome, email, senha } = req.body || {};
  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    nome.trim().length > 100 ||
    typeof email !== "string" ||
    email.length > 150 ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ||
    typeof senha !== "string" ||
    senha.length < 8 ||
    Buffer.byteLength(senha) > 72
  )
    return res
      .status(400)
      .json({
        erro: "Confira nome, e-mail e senha (mínimo 8 caracteres, máximo 72 bytes).",
      });
  nome = nome.trim();
  email = email.trim().toLowerCase();

  if (
    !nome ||
    !email ||
    typeof senha !== "string" ||
    !senha ||
    Buffer.byteLength(senha) > 72
  ) {
    return res.status(400).json({ erro: "Preencha nome, email e senha" });
  }

  usuarioModel.buscarPorEmail(email, (erro, usuarioExistente) => {
    if (erro) {
      console.error("Erro ao verificar usuário:", erro);
      return res.status(500).json({ erro: "Erro ao cadastrar usuário" });
    }

    if (usuarioExistente) {
      return res.status(409).json({ erro: "Este email já está cadastrado" });
    }

    bcrypt.hash(senha, 10, (erro, hash) => {
      if (erro) {
        console.error("Erro ao gerar hash da senha:", erro);
        return res.status(500).json({ erro: "Erro ao cadastrar usuário" });
      }

      usuarioModel.criar({ nome, email, senha: hash }, (erro, novoId) => {
        if (erro) {
          if (erro.code === "ER_DUP_ENTRY" || erro.errcode === 2067)
            return res.status(409).json({ erro: "E-mail já cadastrado" });
          return res.status(500).json({ erro: "Erro ao cadastrar usuário" });
        }
        res
          .status(201)
          .json({ id: novoId, mensagem: "Usuário cadastrado com sucesso" });
      });
    });
  });
}

// POST /api/auth/login - confere email/senha e devolve um token JWT
function login(req, res) {
  let { email, senha } = req.body || {};
  email = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    !email ||
    typeof senha !== "string" ||
    !senha ||
    Buffer.byteLength(senha) > 72
  ) {
    return res.status(400).json({ erro: "Informe email e senha" });
  }

  usuarioModel.buscarPorEmail(email, (erro, usuario) => {
    if (erro) {
      console.error("Erro ao buscar usuário:", erro);
      return res.status(500).json({ erro: "Erro ao autenticar" });
    }

    if (!usuario) {
      return res.status(401).json({ erro: "Email ou senha inválidos" });
    }

    bcrypt.compare(senha, usuario.senha, (erro, confere) => {
      if (erro) {
        console.error("Erro ao comparar senha:", erro);
        return res.status(500).json({ erro: "Erro ao autenticar" });
      }

      if (!confere) {
        return res.status(401).json({ erro: "Email ou senha inválidos" });
      }

      const token = jwt.sign(
        { id: usuario.id, nome: usuario.nome },
        req.app.locals.secret,
        { expiresIn: "2h" },
      );

      if (req.body.web === true)
        return res
          .cookie("aventura", token, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 7200000,
          })
          .json({ autenticado: true });
      res.json({ token });
    });
  });
}

module.exports = {
  cadastrar,
  login,
};
