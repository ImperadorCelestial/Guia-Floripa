const express = require('express');
const router = express.Router();

const curtidosController = require('../controllers/curtidosController');
const autenticarToken = require('../middlewares/autenticarToken');

router.get('/', autenticarToken, curtidosController.listarCurtidos);
router.post('/', autenticarToken, curtidosController.adicionarCurtido);
router.delete('/:id', autenticarToken, curtidosController.removerCurtido);

module.exports = router;
