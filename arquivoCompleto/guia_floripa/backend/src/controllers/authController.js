const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const connection = require('../database/connection');
const {
  emailConfigurado,
  enviarEmailRecuperacao
} = require('../services/emailService');
const {
  normalizarTexto,
  emailValido,
  senhaValida
} = require('../utils/validacoes');

function gerarToken(usuario) {
  return jwt.sign(
    {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      is_admin: Boolean(usuario.is_admin)
    },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
  );
}

function respostaUsuario(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    is_admin: Boolean(usuario.is_admin)
  };
}

const MINUTOS_EXPIRACAO_RECUPERACAO = 30;
const MENSAGEM_RECUPERACAO = 'Se o e-mail estiver cadastrado, enviaremos as instrucoes.';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function gerarTokenRecuperacao() {
  return crypto.randomBytes(32).toString('hex');
}

function linkRecuperacao(token) {
  const frontendUrl = String(process.env.FRONTEND_URL || 'http://127.0.0.1:4173')
    .replace(/\/$/, '');

  return `${frontendUrl}/login-pages/recuperarSenha2.html?token=${encodeURIComponent(token)}`;
}

function exporLinkDesenvolvimento() {
  if (process.env.NODE_ENV === 'production') {
    return false;
  }

  return String(process.env.RESET_PASSWORD_DEV_LINK || 'true').toLowerCase() === 'true';
}

async function recuperarSenha(req, res) {
  try {
    const email = normalizarTexto(req.body.email).toLowerCase();

    if (!emailValido(email) || email.length > 160) {
      return res.status(400).json({ erro: 'E-mail invalido.' });
    }

    const [usuarios] = await connection.execute(
      'SELECT id, nome, email FROM usuarios WHERE email = ? LIMIT 1',
      [email]
    );

    if (usuarios.length === 0) {
      return res.json({ mensagem: MENSAGEM_RECUPERACAO });
    }

    const usuario = usuarios[0];
    const token = gerarTokenRecuperacao();
    const tokenHash = hashToken(token);
    const expiraEm = new Date(Date.now() + MINUTOS_EXPIRACAO_RECUPERACAO * 60 * 1000);
    const link = linkRecuperacao(token);

    await connection.execute(
      `UPDATE recuperacoes_senha
       SET usado_em = NOW()
       WHERE usuario_id = ?
         AND usado_em IS NULL`,
      [usuario.id]
    );

    await connection.execute(
      `INSERT INTO recuperacoes_senha (usuario_id, token_hash, expira_em)
       VALUES (?, ?, ?)`,
      [usuario.id, tokenHash, expiraEm]
    );

    try {
      await enviarEmailRecuperacao({
        email: usuario.email,
        nome: usuario.nome,
        link
      });
    } catch (error) {
      console.error('Erro ao enviar e-mail de recuperacao:', error);
    }

    if (!emailConfigurado()) {
      console.log(`Link de recuperacao para ${usuario.email}: ${link}`);
    }

    const resposta = { mensagem: MENSAGEM_RECUPERACAO };

    if (exporLinkDesenvolvimento()) {
      resposta.link_recuperacao = link;
      resposta.token_recuperacao = token;
    }

    res.json(resposta);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao solicitar recuperacao de senha.' });
  }
}

async function redefinirSenha(req, res) {
  try {
    const token = normalizarTexto(req.body.token);
    const { senha } = req.body;

    if (!token || token.length > 200) {
      return res.status(400).json({ erro: 'Token de recuperacao invalido.' });
    }

    if (!senhaValida(senha)) {
      return res.status(400).json({ erro: 'Senha deve ter entre 6 e 72 caracteres.' });
    }

    const [recuperacoes] = await connection.execute(
      `SELECT id, usuario_id
       FROM recuperacoes_senha
       WHERE token_hash = ?
         AND usado_em IS NULL
         AND expira_em > NOW()
       LIMIT 1`,
      [hashToken(token)]
    );

    if (recuperacoes.length === 0) {
      return res.status(400).json({ erro: 'Link de recuperacao invalido ou expirado.' });
    }

    const recuperacao = recuperacoes[0];
    const senhaHash = await bcrypt.hash(senha, 12);

    await connection.execute(
      'UPDATE usuarios SET senha = ? WHERE id = ?',
      [senhaHash, recuperacao.usuario_id]
    );

    await connection.execute(
      `UPDATE recuperacoes_senha
       SET usado_em = NOW()
       WHERE usuario_id = ?
         AND usado_em IS NULL`,
      [recuperacao.usuario_id]
    );

    res.json({ mensagem: 'Senha redefinida com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao redefinir senha.' });
  }
}

async function cadastro(req, res) {
  try {
    const nome = normalizarTexto(req.body.nome);
    const email = normalizarTexto(req.body.email).toLowerCase();
    const { senha } = req.body;

    if (!nome || nome.length > 120) {
      return res.status(400).json({ erro: 'Nome e obrigatorio e deve ter ate 120 caracteres.' });
    }

    if (!emailValido(email) || email.length > 160) {
      return res.status(400).json({ erro: 'E-mail invalido.' });
    }

    if (!senhaValida(senha)) {
      return res.status(400).json({ erro: 'Senha deve ter entre 6 e 72 caracteres.' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ erro: 'JWT_SECRET nao configurado.' });
    }

    const [usuariosExistentes] = await connection.execute(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuariosExistentes.length > 0) {
      return res.status(409).json({ erro: 'E-mail ja cadastrado.' });
    }

    const [admins] = await connection.execute(
      'SELECT COUNT(*) AS total FROM usuarios WHERE is_admin = 1'
    );

    const isAdmin = admins[0].total === 0 ? 1 : 0;
    const senhaHash = await bcrypt.hash(senha, 12);

    const [resultado] = await connection.execute(
      'INSERT INTO usuarios (nome, email, senha, is_admin) VALUES (?, ?, ?, ?)',
      [nome, email, senhaHash, isAdmin]
    );

    const usuario = {
      id: resultado.insertId,
      nome,
      email,
      is_admin: isAdmin
    };

    res.status(201).json({
      mensagem: 'Usuario cadastrado com sucesso.',
      usuario: respostaUsuario(usuario),
      token: gerarToken(usuario)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao cadastrar usuario.' });
  }
}

async function login(req, res) {
  try {
    const email = normalizarTexto(req.body.email).toLowerCase();
    const { senha } = req.body;

    if (!emailValido(email) || !senha) {
      return res.status(400).json({ erro: 'E-mail e senha sao obrigatorios.' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ erro: 'JWT_SECRET nao configurado.' });
    }

    const [usuarios] = await connection.execute(
      'SELECT id, nome, email, senha, is_admin FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({ erro: 'Credenciais invalidas.' });
    }

    const usuario = usuarios[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(401).json({ erro: 'Credenciais invalidas.' });
    }

    res.json({
      mensagem: 'Login realizado com sucesso.',
      usuario: respostaUsuario(usuario),
      token: gerarToken(usuario)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao realizar login.' });
  }
}

function me(req, res) {
  res.json({ usuario: respostaUsuario(req.usuario) });
}

module.exports = {
  cadastro,
  login,
  recuperarSenha,
  redefinirSenha,
  me
};
