const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");

const caminhoBanco = path.join(__dirname, "../../database.sqlite");
const caminhoScriptSql = path.join(__dirname, "../../db_bikecity.sql");

class ConexaoBanco {
  constructor() {
    this.db = new DatabaseSync(caminhoBanco);
    this.inicializar();
  }

  inicializar() {
    const scriptSql = fs
      .readFileSync(caminhoScriptSql, "utf8")
      .replace(/^CREATE DATABASE IF NOT EXISTS db_bikecity;\s*/m, "")
      .replace(/^USE db_bikecity;\s*/m, "")
      .replace(/INT AUTO_INCREMENT PRIMARY KEY/g, "INTEGER PRIMARY KEY");
    this.db.exec(scriptSql);
    this.seedDadosIniciais();
  }

  seedDadosIniciais() {
    const usuariosPadrao = [
      {
        id: 1,
        nome: "Gerente Teste",
        email: "gerente@teste.com",
        senha_hash: bcrypt.hashSync("senha123", 10),
        cargo: "Gerente",
        perfil: "GERENTE",
      },
      {
        id: 2,
        nome: "Analista Teste",
        email: "analista@teste.com",
        senha_hash: bcrypt.hashSync("senha123", 10),
        cargo: "Analista",
        perfil: "ANALISTA",
      },
    ];

    for (const usuario of usuariosPadrao) {
      this.db
        .prepare(
          "INSERT INTO usuarios (id, nome, email, senha_hash, cargo, perfil, ativo, tentativas_falhas, bloqueado_until) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET nome = excluded.nome, email = excluded.email, senha_hash = excluded.senha_hash, cargo = excluded.cargo, perfil = excluded.perfil, ativo = excluded.ativo, tentativas_falhas = excluded.tentativas_falhas, bloqueado_until = excluded.bloqueado_until",
        )
        .run(
          usuario.id,
          usuario.nome,
          usuario.email,
          usuario.senha_hash,
          usuario.cargo,
          usuario.perfil,
          1,
          0,
          null,
        );
    }

    this.db
      .prepare(
        "INSERT OR IGNORE INTO fornecedores (id, nome, cnpj, contato, ativo) VALUES (?, ?, ?, ?, ?)",
      )
      .run(1, "Fornecedor Padrão", null, "Contato padrão", 1);

    this.db
      .prepare(
        "INSERT OR IGNORE INTO produtos (id, nome, codigo_interno, categoria, unidade_medida, localizacao_deposito, fornecedor_id, custo, dimensoes, estoque_atual, estoque_minimo, estado_montagem, ativo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        1,
        "Bateria X",
        "BAT-001",
        "COMPONENTE_ELETRICO",
        "UN",
        "Setor B",
        1,
        100,
        null,
        0,
        3,
        "NAO_APLICA",
        1,
      );

    this.db
      .prepare(
        "INSERT OR IGNORE INTO produtos (id, nome, codigo_interno, categoria, unidade_medida, localizacao_deposito, fornecedor_id, custo, dimensoes, estoque_atual, estoque_minimo, estado_montagem, ativo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        2,
        "Peça A",
        "PEC-001",
        "PECA_ESTRUTURAL",
        "UN",
        "Setor A",
        1,
        50,
        null,
        4,
        5,
        "NAO_APLICA",
        1,
      );
  }

  resetarBanco() {
    this.db.exec(
      "DELETE FROM movimentacoes; DELETE FROM alertas; DELETE FROM auditoria; DELETE FROM produtos; DELETE FROM usuarios; DELETE FROM fornecedores;",
    );
    this.seedDadosIniciais();
  }
  getDb() {
    return this.db;
  }
}

const conexaoInstancia = new ConexaoBanco();
module.exports = conexaoInstancia;
