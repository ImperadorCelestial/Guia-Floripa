const jwt = require('jsonwebtoken');

function autenticarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token de autenticacao nao informado.' });
  }

  const token = authHeader.split(' ')[1];

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ erro: 'JWT_SECRET nao configurado.' });
  }

  try {
    const usuario = jwt.verify(token, process.env.JWT_SECRET);

    if (!usuario.id) {
      return res.status(403).json({ erro: 'Token invalido.' });
    }

    req.usuario = {
      id: Number(usuario.id),
      nome: usuario.nome,
      email: usuario.email,
      is_admin: Boolean(usuario.is_admin)
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ erro: 'Token expirado.' });
    }

    return res.status(403).json({ erro: 'Token invalido.' });
  }
}

module.exports = autenticarToken;
