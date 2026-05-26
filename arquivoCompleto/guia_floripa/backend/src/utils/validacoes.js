function normalizarTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function idValido(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

function senhaValida(senha) {
  return typeof senha === 'string' && senha.length >= 6 && senha.length <= 72;
}

module.exports = {
  normalizarTexto,
  emailValido,
  idValido,
  senhaValida
};
