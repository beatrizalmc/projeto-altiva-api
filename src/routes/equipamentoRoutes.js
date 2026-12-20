const validar = require("../middlewares/validar");
const express = require("express");
const router = express.Router();
router.param("id", (req, res, next, id) =>
  /^[1-9][0-9]*$/.test(id) && Number(id) <= 2147483647
    ? next()
    : res.status(400).json({ erro: "ID inválido" }),
);
const autenticar = require("../middlewares/autenticar");
const equipamentoController = require("../controllers/equipamentoController");

// GET /api/equipamentos - lista todos os equipamentos
router.get("/", equipamentoController.listar);

// GET /api/equipamentos/:id - busca um equipamento específico
router.get("/:id", equipamentoController.buscar);

// POST /api/equipamentos - cria um novo equipamento
router.post("/", autenticar, validar, equipamentoController.criar);

// PUT /api/equipamentos/:id - atualiza um equipamento existente
router.put("/:id", autenticar, validar, equipamentoController.atualizar);

// DELETE /api/equipamentos/:id - remove um equipamento
router.delete("/:id", autenticar, equipamentoController.remover);

module.exports = router;
