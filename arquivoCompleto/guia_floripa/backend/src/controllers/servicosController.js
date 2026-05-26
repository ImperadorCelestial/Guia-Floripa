const connection = require('../database/connection');
const { normalizarTexto, idValido } = require('../utils/validacoes');

function validarServico(body) {
  const servico = {
    nome: normalizarTexto(body.nome),
    categoria: normalizarTexto(body.categoria),
    bairro: normalizarTexto(body.bairro),
    endereco: normalizarTexto(body.endereco),
    telefone: normalizarTexto(body.telefone) || null,
    horario_funcionamento: normalizarTexto(body.horario_funcionamento) || null,
    descricao: normalizarTexto(body.descricao) || null
  };

  if (!servico.nome || servico.nome.length > 120) {
    return { erro: 'Nome e obrigatorio e deve ter ate 120 caracteres.' };
  }

  if (!servico.categoria || servico.categoria.length > 80) {
    return { erro: 'Categoria e obrigatoria e deve ter ate 80 caracteres.' };
  }

  if (!servico.bairro || servico.bairro.length > 80) {
    return { erro: 'Bairro e obrigatorio e deve ter ate 80 caracteres.' };
  }

  if (!servico.endereco || servico.endereco.length > 180) {
    return { erro: 'Endereco e obrigatorio e deve ter ate 180 caracteres.' };
  }

  if (servico.telefone && servico.telefone.length > 30) {
    return { erro: 'Telefone deve ter ate 30 caracteres.' };
  }

  if (servico.horario_funcionamento && servico.horario_funcionamento.length > 120) {
    return { erro: 'Horario de funcionamento deve ter ate 120 caracteres.' };
  }

  if (servico.descricao && servico.descricao.length > 1000) {
    return { erro: 'Descricao deve ter ate 1000 caracteres.' };
  }

  return { servico };
}

async function categoriaExiste(categoria) {
  const [categorias] = await connection.execute(
    'SELECT nome FROM categorias WHERE nome = ? LIMIT 1',
    [categoria]
  );

  return categorias.length > 0;
}

async function listarServicos(req, res) {
  try {
    const pesquisa = normalizarTexto(req.query.q);

    if (pesquisa) {
      const termo = `%${pesquisa}%`;
      const [servicos] = await connection.execute(
        `SELECT * FROM servicos
         WHERE nome LIKE ?
            OR categoria LIKE ?
            OR bairro LIKE ?
            OR endereco LIKE ?
         ORDER BY criado_em DESC`,
        [termo, termo, termo, termo]
      );

      return res.status(200).json(servicos);
    }

    const [servicos] = await connection.execute(
      'SELECT * FROM servicos ORDER BY criado_em DESC'
    );

    res.status(200).json(servicos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao listar servicos.' });
  }
}

async function listarCategorias(req, res) {
  try {
    const [categorias] = await connection.execute(
      'SELECT nome FROM categorias ORDER BY nome ASC'
    );

    res.status(200).json(categorias.map((linha) => linha.nome));
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao listar categorias.' });
  }
}

async function buscarServico(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de servico invalido.' });
    }

    const [servicos] = await connection.execute(
      'SELECT * FROM servicos WHERE id = ?',
      [id]
    );

    if (servicos.length === 0) {
      return res.status(404).json({ erro: 'Servico nao encontrado.' });
    }

    res.status(200).json(servicos[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar servico.' });
  }
}

async function criarServico(req, res) {
  try {
    const { servico, erro } = validarServico(req.body);

    if (erro) {
      return res.status(400).json({ erro });
    }

    if (!(await categoriaExiste(servico.categoria))) {
      return res.status(400).json({
        erro: 'Categoria invalida. Selecione uma categoria existente.'
      });
    }

    const [resultado] = await connection.execute(
      `INSERT INTO servicos
      (nome, categoria, bairro, endereco, telefone, horario_funcionamento, descricao)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        servico.nome,
        servico.categoria,
        servico.bairro,
        servico.endereco,
        servico.telefone,
        servico.horario_funcionamento,
        servico.descricao
      ]
    );

    res.status(201).json({
      mensagem: 'Servico cadastrado com sucesso.',
      id: resultado.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao cadastrar servico.' });
  }
}

async function atualizarServico(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de servico invalido.' });
    }

    const { servico, erro } = validarServico(req.body);

    if (erro) {
      return res.status(400).json({ erro });
    }

    if (!(await categoriaExiste(servico.categoria))) {
      return res.status(400).json({
        erro: 'Categoria invalida. Selecione uma categoria existente.'
      });
    }

    const [resultado] = await connection.execute(
      `UPDATE servicos SET
        nome = ?,
        categoria = ?,
        bairro = ?,
        endereco = ?,
        telefone = ?,
        horario_funcionamento = ?,
        descricao = ?
      WHERE id = ?`,
      [
        servico.nome,
        servico.categoria,
        servico.bairro,
        servico.endereco,
        servico.telefone,
        servico.horario_funcionamento,
        servico.descricao,
        id
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Servico nao encontrado.' });
    }

    res.json({ mensagem: 'Servico atualizado com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao atualizar servico.' });
  }
}

async function deletarServico(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de servico invalido.' });
    }

    const [resultado] = await connection.execute(
      'DELETE FROM servicos WHERE id = ?',
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Servico nao encontrado.' });
    }

    res.json({ mensagem: 'Servico deletado com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao deletar servico.' });
  }
}

module.exports = {
  listarServicos,
  listarCategorias,
  buscarServico,
  criarServico,
  atualizarServico,
  deletarServico
};
