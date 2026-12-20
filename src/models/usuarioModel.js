const conexao = require("../config/db");

// Busca um usuário pelo email (usado no login)
function buscarPorEmail(email, callback) {
  conexao.query(
    "SELECT * FROM usuario WHERE email = ?",
    [email],
    (erro, resultado) => {
      if (erro) {
        return callback(erro, null);
      }
      callback(null, resultado[0]);
    },
  );
}

// Cria um novo usuário (cadastro) - a senha já deve chegar criptografada
function criar(usuario, callback) {
  const { nome, email, senha } = usuario;

  const sql = "INSERT INTO usuario (nome, email, senha) VALUES (?, ?, ?)";

  conexao.query(sql, [nome, email, senha], (erro, resultado) => {
    if (erro) {
      return callback(erro, null);
    }
    callback(null, resultado.insertId);
  });
}

module.exports = {
  buscarPorEmail,
  criar,
};
