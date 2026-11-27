const express = require('express');
const { obtenerDivisas } = require('../controllers/exchangeController');
const { verificarToken } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', verificarToken, obtenerDivisas);

module.exports = router;
