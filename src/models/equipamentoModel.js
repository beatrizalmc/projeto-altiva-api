const conexao = require("../config/db");

// Busca todos os equipamentos
function listarTodos(callback) {
  const sql = `SELECT
        id, imagem, nome, descricao, categoria, nivel,
        preco_diaria AS precoDiaria,
        periodo_minimo AS periodoMinimo,
        data_disponivel AS dataDisponivel,
        unidades_disponiveis AS unidadesDisponiveis
        FROM equipamento`;

  conexao.query(sql, (erro, resultado) => {
    if (erro) {
      return callback(erro, null);
    }
    callback(null, resultado);
  });
}

// Busca um equipamento pelo ID
function buscarPorId(id, callback) {
  const sql = `SELECT
        id, imagem, nome, descricao, categoria, nivel,
        preco_diaria AS precoDiaria,
        periodo_minimo AS periodoMinimo,
        data_disponivel AS dataDisponivel,
        unidades_disponiveis AS unidadesDisponiveis
        FROM equipamento WHERE id = ?`;

  conexao.query(sql, [id], (erro, resultado) => {
    if (erro) {
      return callback(erro, null);
    }
    callback(null, resultado[0]);
  });
}

// Cria um novo equipamento
function criar(equipamento, callback) {
  const {
    nome,
    descricao,
    categoria,
    nivel,
    precoDiaria,
    periodoMinimo,
    dataDisponivel,
    unidadesDisponiveis,
  } = equipamento;

  const sql = `INSERT INTO equipamento
        (imagem, nome, descricao, categoria, nivel, preco_diaria, periodo_minimo, data_disponivel, unidades_disponiveis)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  conexao.query(
    sql,
    [
      equipamento.imagem,
      nome,
      descricao,
      categoria,
      nivel,
      precoDiaria,
      periodoMinimo,
      dataDisponivel,
      unidadesDisponiveis,
    ],
    (erro, resultado) => {
      if (erro) {
        return callback(erro, null);
      }
      callback(null, resultado.insertId);
    },
  );
}

// Atualiza um equipamento existente
function atualizar(id, equipamento, callback) {
  const {
    nome,
    descricao,
    categoria,
    nivel,
    precoDiaria,
    periodoMinimo,
    dataDisponivel,
    unidadesDisponiveis,
  } = equipamento;

  const sql = `UPDATE equipamento
        SET imagem = ?, nome = ?, descricao = ?, categoria = ?, nivel = ?,
            preco_diaria = ?, periodo_minimo = ?, data_disponivel = ?, unidades_disponiveis = ?
        WHERE id = ?`;

  conexao.query(
    sql,
    [
      equipamento.imagem,
      nome,
      descricao,
      categoria,
      nivel,
      precoDiaria,
      periodoMinimo,
      dataDisponivel,
      unidadesDisponiveis,
      id,
    ],
    (erro, resultado) => {
      if (erro) {
        return callback(erro, null);
      }
      callback(null, resultado.affectedRows > 0);
    },
  );
}

// Remove um equipamento
function remover(id, callback) {
  conexao.query(
    "DELETE FROM equipamento WHERE id = ?",
    [id],
    (erro, resultado) => {
      if (erro) {
        return callback(erro, null);
      }
      callback(null, resultado.affectedRows > 0);
    },
  );
}

module.exports = {
  listarTodos,
  buscarPorId,
  criar,
  atualizar,
  remover,
};
