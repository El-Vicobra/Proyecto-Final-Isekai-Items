const express = require('express');
const { obtenerEstadisticas } = require('../controllers/adminController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/stats', verificarToken, soloAdmin, obtenerEstadisticas);

module.exports = router;
