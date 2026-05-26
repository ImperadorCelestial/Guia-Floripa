function verificarAdmin(req, res, next) {
  if (!req.usuario) {
    return res.status(401).json({ erro: 'Usuario nao autenticado.' });
  }

  if (!req.usuario.is_admin) {
    return res.status(403).json({
      erro: 'Acesso negado. Apenas administradores podem executar esta acao.'
    });
  }

  next();
}

module.exports = verificarAdmin;
