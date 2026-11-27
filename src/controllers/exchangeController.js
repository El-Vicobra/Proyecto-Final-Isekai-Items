const { getExchangeRates } = require('../services/exchangeService');

// Expone las tasas vigentes MXN -> USD/JPY (live, cache o fallback)
const obtenerDivisas = async (req, res, next) => {
    try {
        const exchangeData = await getExchangeRates();

        return res.status(200).json({
            ok: true,
            message: 'Tipos de cambio obtenidos exitosamente.',
            data: exchangeData
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { obtenerDivisas };
