const nodemailer = require('nodemailer');

function valorBooleano(valor) {
  return String(valor || '').toLowerCase() === 'true';
}

function emailConfigurado() {
  return Boolean(
    process.env.SMTP_HOST
    && process.env.SMTP_PORT
    && process.env.SMTP_FROM
  );
}

function criarTransportador() {
  const configuracao = {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: valorBooleano(process.env.SMTP_SECURE)
  };

  if (process.env.SMTP_USER) {
    configuracao.auth = {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    };
  }

  return nodemailer.createTransport(configuracao);
}

async function enviarEmailRecuperacao({ email, nome, link }) {
  if (!emailConfigurado()) {
    return false;
  }

  const transportador = criarTransportador();

  await transportador.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Recuperacao de senha - Guia Floripa',
    text: [
      `Ola, ${nome || 'usuario'}.`,
      '',
      'Use o link abaixo para criar uma nova senha no Guia Floripa.',
      link,
      '',
      'Este link expira em 30 minutos. Se voce nao pediu a recuperacao, ignore este e-mail.'
    ].join('\n')
  });

  return true;
}

module.exports = {
  emailConfigurado,
  enviarEmailRecuperacao
};
