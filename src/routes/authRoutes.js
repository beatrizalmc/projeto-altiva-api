const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// POST /api/auth/cadastro - cria um usuário para poder testar o login
router.post("/cadastro", authController.cadastrar);

// POST /api/auth/login - devolve o token JWT usado nas rotas protegidas
router.post("/login", authController.login);

module.exports = router;
