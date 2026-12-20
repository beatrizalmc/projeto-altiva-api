-- Script completo do banco equipamentos_aventura
-- Rode este arquivo inteiro no MySQL (Workbench, DBeaver, ou linha de comando)

CREATE DATABASE IF NOT EXISTS equipamentos_aventura;
USE equipamentos_aventura;

-- Tabela de equipamentos (atividade 2)
CREATE TABLE IF NOT EXISTS equipamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(100) NOT NULL,
    nivel VARCHAR(50) NOT NULL,
    preco_diaria DECIMAL(10,2) NOT NULL,
    periodo_minimo INT NOT NULL,
    data_disponivel DATE NOT NULL,
    imagem INT DEFAULT 0,
    unidades_disponiveis INT NOT NULL DEFAULT 0
);

-- Tabela de usuários (atividade 3, para login e autenticação)
CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);
