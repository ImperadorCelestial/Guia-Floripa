const bcrypt = require('bcrypt');

const connection = require('../database/connection');
const {
  normalizarTexto,
  emailValido,
  idValido,
  senhaValida
} = require('../utils/validacoes');

function usuarioSeguro(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    is_admin: Boolean(usuario.is_admin),
    criado_em: usuario.criado_em
  };
}

async function listarUsuarios(req, res) {
  try {
    const [usuarios] = await connection.execute(
      'SELECT id, nome, email, is_admin, criado_em FROM usuarios ORDER BY criado_em DESC'
    );

    res.json(usuarios.map(usuarioSeguro));
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao listar usuarios.' });
  }
}

async function buscarUsuario(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de usuario invalido.' });
    }

    if (!req.usuario.is_admin && Number(id) !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado a este usuario.' });
    }

    const [usuarios] = await connection.execute(
      'SELECT id, nome, email, is_admin, criado_em FROM usuarios WHERE id = ?',
      [id]
    );

    if (usuarios.length === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    res.json(usuarioSeguro(usuarios[0]));
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar usuario.' });
  }
}

async function criarUsuario(req, res) {
  try {
    const nome = normalizarTexto(req.body.nome);
    const email = normalizarTexto(req.body.email).toLowerCase();
    const { senha } = req.body;
    const isAdmin = req.body.is_admin === true || req.body.is_admin === 1 ? 1 : 0;

    if (!nome || nome.length > 120) {
      return res.status(400).json({ erro: 'Nome e obrigatorio e deve ter ate 120 caracteres.' });
    }

    if (!emailValido(email) || email.length > 160) {
      return res.status(400).json({ erro: 'E-mail invalido.' });
    }

    if (!senhaValida(senha)) {
      return res.status(400).json({ erro: 'Senha deve ter entre 6 e 72 caracteres.' });
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const [resultado] = await connection.execute(
      'INSERT INTO usuarios (nome, email, senha, is_admin) VALUES (?, ?, ?, ?)',
      [nome, email, senhaHash, isAdmin]
    );

    res.status(201).json({
      mensagem: 'Usuario cadastrado com sucesso.',
      usuario: {
        id: resultado.insertId,
        nome,
        email,
        is_admin: Boolean(isAdmin)
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'E-mail ja cadastrado.' });
    }

    console.error(error);
    res.status(500).json({ erro: 'Erro ao cadastrar usuario.' });
  }
}

async function atualizarUsuario(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de usuario invalido.' });
    }

    if (!req.usuario.is_admin && Number(id) !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado a este usuario.' });
    }

    const [usuarios] = await connection.execute(
      'SELECT id, nome, email, is_admin FROM usuarios WHERE id = ?',
      [id]
    );

    if (usuarios.length === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    const usuarioAtual = usuarios[0];
    const nome = normalizarTexto(req.body.nome) || usuarioAtual.nome;
    const email = req.body.email
      ? normalizarTexto(req.body.email).toLowerCase()
      : usuarioAtual.email;
    const isAdmin = req.usuario.is_admin && req.body.is_admin !== undefined
      ? (req.body.is_admin === true || req.body.is_admin === 1 ? 1 : 0)
      : usuarioAtual.is_admin;

    if (!emailValido(email) || email.length > 160) {
      return res.status(400).json({ erro: 'E-mail invalido.' });
    }

    if (!nome || nome.length > 120) {
      return res.status(400).json({ erro: 'Nome deve ter ate 120 caracteres.' });
    }

    if (req.body.senha) {
      if (!senhaValida(req.body.senha)) {
        return res.status(400).json({ erro: 'Senha deve ter entre 6 e 72 caracteres.' });
      }

      const senhaHash = await bcrypt.hash(req.body.senha, 12);

      await connection.execute(
        'UPDATE usuarios SET nome = ?, email = ?, senha = ?, is_admin = ? WHERE id = ?',
        [nome, email, senhaHash, isAdmin, id]
      );
    } else {
      await connection.execute(
        'UPDATE usuarios SET nome = ?, email = ?, is_admin = ? WHERE id = ?',
        [nome, email, isAdmin, id]
      );
    }

    res.json({
      mensagem: 'Usuario atualizado com sucesso.',
      usuario: {
        id: Number(id),
        nome,
        email,
        is_admin: Boolean(isAdmin)
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'E-mail ja cadastrado.' });
    }

    console.error(error);
    res.status(500).json({ erro: 'Erro ao atualizar usuario.' });
  }
}

async function deletarUsuario(req, res) {
  try {
    const { id } = req.params;

    if (!idValido(id)) {
      return res.status(400).json({ erro: 'ID de usuario invalido.' });
    }

    const [resultado] = await connection.execute(
      'DELETE FROM usuarios WHERE id = ?',
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    res.json({ mensagem: 'Usuario deletado com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao deletar usuario.' });
  }
}

module.exports = {
  listarUsuarios,
  buscarUsuario,
  criarUsuario,
  atualizarUsuario,
  deletarUsuario
};
