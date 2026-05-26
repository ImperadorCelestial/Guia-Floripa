const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const prepararBanco = require('./database/setup');
const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const servicosRoutes = require('./routes/servicosRoutes');
const curtidosRoutes = require('./routes/curtidosRoutes');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../front-end')));

app.use('/auth', authRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/servicos', servicosRoutes);
app.use('/curtidos', curtidosRoutes);

app.get('/', (req, res) => {
  res.send('API Guia Floripa funcionando!');
});

const PORT = process.env.PORT || 3001;

async function iniciarServidor() {
  try {
    await prepararBanco();

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao preparar banco de dados:', error);
    process.exit(1);
  }
}

iniciarServidor();
