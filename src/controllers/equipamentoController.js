const detalhes = new Map(Object.entries(require("../detalhes.json")));
const equipamentoModel = require("../models/equipamentoModel");

// GET /api/equipamentos - lista todos os equipamentos
function listar(req, res) {
  equipamentoModel.listarTodos((erro, equipamentos) => {
    if (erro) {
      console.error("Erro ao listar equipamentos:", erro);
      return res.status(500).json({ erro: "Erro ao buscar equipamentos" });
    }
    res.json(equipamentos);
  });
}

// GET /api/equipamentos/:id - busca um equipamento específico
function buscar(req, res) {
  const id = req.params.id;

  equipamentoModel.buscarPorId(id, (erro, equipamento) => {
    if (erro) {
      console.error("Erro ao buscar equipamento:", erro);
      return res.status(500).json({ erro: "Erro ao buscar equipamento" });
    }

    if (!equipamento) {
      return res.status(404).json({ erro: "Equipamento não encontrado" });
    }

    const [complemento = "", ...comentarios] =
      detalhes.get(equipamento.nome) || [];
    res.json({
      ...equipamento,
      complemento,
      avaliacoes: comentarios.map(([autor, nota, texto]) => ({
        autor,
        nota,
        texto,
      })),
    });
  });
}

// POST /api/equipamentos - cria um novo equipamento
function criar(req, res) {
  equipamentoModel.criar(req.body, (erro, novoId) => {
    if (erro) {
      console.error("Erro ao criar equipamento:", erro);
      return res.status(500).json({ erro: "Erro ao criar equipamento" });
    }
    res
      .status(201)
      .json({ id: novoId, mensagem: "Equipamento criado com sucesso" });
  });
}

// PUT /api/equipamentos/:id - atualiza um equipamento existente
function atualizar(req, res) {
  const id = req.params.id;

  equipamentoModel.atualizar(id, req.body, (erro, atualizado) => {
    if (erro) {
      console.error("Erro ao atualizar equipamento:", erro);
      return res.status(500).json({ erro: "Erro ao atualizar equipamento" });
    }

    if (!atualizado) {
      return res.status(404).json({ erro: "Equipamento não encontrado" });
    }

    res.json({ mensagem: "Equipamento atualizado com sucesso" });
  });
}

// DELETE /api/equipamentos/:id - remove um equipamento
function remover(req, res) {
  const id = req.params.id;

  equipamentoModel.remover(id, (erro, removido) => {
    if (erro) {
      console.error("Erro ao remover equipamento:", erro);
      return res.status(500).json({ erro: "Erro ao remover equipamento" });
    }

    if (!removido) {
      return res.status(404).json({ erro: "Equipamento não encontrado" });
    }

    return res.status(204).send();
  });
}

module.exports = {
  listar,
  buscar,
  criar,
  atualizar,
  remover,
};
