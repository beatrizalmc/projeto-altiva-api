const fs = require("node:fs");
const path = require("node:path");
const env = process.env;
if (env.DB_DRIVER === "mysql") {
  module.exports = require("mysql2").createPool({
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME || "equipamentos_aventura",
    dateStrings: true,
    decimalNumbers: true,
  });
} else {
  // Adaptador local para executar as mesmas consultas dos models sem instalar MySQL.
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(env.SQLITE_PATH || "aventura.sqlite");
  const read = (name) =>
    fs.readFileSync(path.join(__dirname, "../..", name), "utf8");
  if (
    !db.prepare("SELECT name FROM sqlite_master WHERE name='equipamento'").get()
  ) {
    db.exec(
      "BEGIN;" +
        read("schema.sql")
          .replace(/^(CREATE DATABASE|USE ).*$/gm, "")
          .replaceAll(
            "INT AUTO_INCREMENT PRIMARY KEY",
            "INTEGER PRIMARY KEY AUTOINCREMENT",
          ) +
        read("seed.sql") +
        "COMMIT;",
    );
  }
  exports.query = (sql, args, callback) => {
    if (typeof args === "function") {
      callback = args;
      args = [];
    }
    let result;
    try {
      const stmt = db.prepare(sql);
      if (/^\s*SELECT/i.test(sql)) result = stmt.all(...args);
      else {
        const info = stmt.run(...args);
        result = { insertId: info.lastInsertRowid, affectedRows: info.changes };
      }
    } catch (error) {
      return callback(error);
    }
    callback(null, result);
  };
}
