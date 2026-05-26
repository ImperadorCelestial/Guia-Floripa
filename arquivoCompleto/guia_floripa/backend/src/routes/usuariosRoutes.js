const express = require('express');
const router = express.Router();

const usuariosController = require('../controllers/usuariosController');
const autenticarToken = require('../middlewares/autenticarToken');
const verificarAdmin = require('../middlewares/verificarAdmin');

router.get('/', autenticarToken, verificarAdmin, usuariosController.listarUsuarios);
router.get('/:id', autenticarToken, usuariosController.buscarUsuario);
router.post('/', autenticarToken, verificarAdmin, usuariosController.criarUsuario);
router.put('/:id', autenticarToken, usuariosController.atualizarUsuario);
router.delete('/:id', autenticarToken, verificarAdmin, usuariosController.deletarUsuario);

module.exports = router;
