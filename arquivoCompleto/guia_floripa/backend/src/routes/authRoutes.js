const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const autenticarToken = require('../middlewares/autenticarToken');

router.post('/cadastro', authController.cadastro);
router.post('/login', authController.login);
router.post('/recuperar-senha', authController.recuperarSenha);
router.post('/redefinir-senha', authController.redefinirSenha);
router.get('/me', autenticarToken, authController.me);

module.exports = router;
