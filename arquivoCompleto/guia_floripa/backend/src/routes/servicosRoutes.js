const express = require('express');
const router = express.Router();

const servicosController = require('../controllers/servicosController');
const autenticarToken = require('../middlewares/autenticarToken');
const verificarAdmin = require('../middlewares/verificarAdmin');

router.get('/', servicosController.listarServicos);
router.get('/categorias', servicosController.listarCategorias);
router.get('/:id', servicosController.buscarServico);
router.post('/', autenticarToken, verificarAdmin, servicosController.criarServico);
router.put('/:id', autenticarToken, verificarAdmin, servicosController.atualizarServico);
router.delete('/:id', autenticarToken, verificarAdmin, servicosController.deletarServico);

module.exports = router;
