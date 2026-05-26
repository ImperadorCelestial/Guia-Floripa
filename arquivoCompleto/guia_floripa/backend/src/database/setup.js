const connection = require('./connection');

async function colunaExiste(tabela, coluna) {
  const [linhas] = await connection.execute(
    `SELECT COUNT(*) AS total
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tabela, coluna]
  );

  return linhas[0].total > 0;
}

async function colunaTemLimiteMenor(tabela, coluna, limiteMinimo) {
  const [linhas] = await connection.execute(
    `SELECT CHARACTER_MAXIMUM_LENGTH AS limite
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tabela, coluna]
  );

  return linhas.length > 0
    && linhas[0].limite !== null
    && linhas[0].limite < limiteMinimo;
}

async function prepararBanco() {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(80) NOT NULL UNIQUE,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.execute(
    `INSERT IGNORE INTO categorias (nome)
     VALUES (?), (?), (?), (?), (?)`,
    ['Terminal', 'Governo', 'Saude', 'Programas Sociais', 'Seguranca']
  );

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      senha VARCHAR(255) NOT NULL,
      is_admin TINYINT(1) NOT NULL DEFAULT 0,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  if (!(await colunaExiste('usuarios', 'is_admin'))) {
    await connection.execute(
      'ALTER TABLE usuarios ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0'
    );
  }

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS recuperacoes_senha (
      id INT AUTO_INCREMENT PRIMARY KEY,
      usuario_id INT NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE,
      expira_em DATETIME NOT NULL,
      usado_em DATETIME,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      KEY idx_recuperacoes_senha_usuario (usuario_id),
      KEY idx_recuperacoes_senha_expira (expira_em),
      CONSTRAINT fk_recuperacoes_senha_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE
    )
  `);

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(120) NOT NULL,
      categoria VARCHAR(80) NOT NULL,
      bairro VARCHAR(80) NOT NULL,
      endereco VARCHAR(180) NOT NULL,
      telefone VARCHAR(30),
      horario_funcionamento VARCHAR(120),
      descricao VARCHAR(1000),
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  if (await colunaTemLimiteMenor('servicos', 'horario_funcionamento', 120)) {
    await connection.execute(`
      ALTER TABLE servicos
      MODIFY COLUMN horario_funcionamento VARCHAR(120)
    `);
  }

  await connection.execute(`
    INSERT IGNORE INTO categorias (nome)
    SELECT DISTINCT categoria
    FROM servicos
    WHERE categoria IS NOT NULL
      AND TRIM(categoria) <> ''
  `);

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS curtidos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      usuario_id INT NOT NULL,
      servico_id INT NOT NULL,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY usuario_servico_unico (usuario_id, servico_id),
      CONSTRAINT fk_curtidos_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_curtidos_servico
        FOREIGN KEY (servico_id) REFERENCES servicos(id)
        ON DELETE CASCADE
    )
  `);
}

module.exports = prepararBanco;
