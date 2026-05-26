const connection = require('../database/connection');
const { idValido } = require('../utils/validacoes');

async function listarCurtidos(req, res) {
  try {
    const [servicos] = await connection.execute(
      `SELECT s.*
       FROM curtidos c
       INNER JOIN servicos s ON s.id = c.servico_id
       WHERE c.usuario_id = ?
       ORDER BY c.criado_em DESC`,
      [req.usuario.id]
    );

    res.json(servicos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao listar curtidos.' });
  }
}

async function adicionarCurtido(req, res) {
  try {
    const { servico_id } = req.body;

    if (!idValido(servico_id)) {
      return res.status(400).json({ erro: 'ID de servico invalido.' });
    }

    const [servicos] = await connection.execute(
      'SELECT id FROM servicos WHERE id = ?',
      [servico_id]
    );

    if (servicos.length === 0) {
      return res.status(404).json({ erro: 'Servico nao encontrado.' });
    }

    await connection.execute(
      'INSERT IGNORE INTO curtidos (usuario_id, servico_id) VALUES (?, ?)',
      [req.usuario.id, servico_id]
    );

    res.status(201).json({ mensagem: 'Servico salvo nos curtidos.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao adicionar curtido.' });
  }
}

async function removerCurtido(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de servico invalido.' });
    }

    const [resultado] = await connection.execute(
      'DELETE FROM curtidos WHERE usuario_id = ? AND servico_id = ?',
      [req.usuario.id, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Curtido nao encontrado.' });
    }

    res.json({ mensagem: 'Servico removido dos curtidos.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao remover curtido.' });
  }
}

module.exports = {
  listarCurtidos,
  adicionarCurtido,
  removerCurtido
};
