const Product = require('../models/Product');
const User = require('../models/User');

// Devuelve métricas consolidadas del inventario y usuarios para el panel administrativo
const obtenerEstadisticas = async (req, res, next) => {
    try {
        const [totalProductos, productosBajoStock, inventarioAgg, totalUsuarios] = await Promise.all([
            Product.countDocuments(),
            Product.countDocuments({ stock: { $lte: 3 } }),
            Product.aggregate([
                {
                    $group: {
                        _id: null,
                        totalUnidadesStock: { $sum: '$stock' },
                        valorInventarioMXN: { $sum: { $multiply: ['$precio', '$stock'] } }
                    }
                }
            ]),
            User.countDocuments()
        ]);

        const resumenInventario =
            Array.isArray(inventarioAgg) && inventarioAgg.length > 0
                ? inventarioAgg[0]
                : { totalUnidadesStock: 0, valorInventarioMXN: 0 };

        return res.status(200).json({
            ok: true,
            message: 'Estadísticas administrativas obtenidas exitosamente.',
            data: {
                totalProductos,
                totalUnidadesStock: resumenInventario.totalUnidadesStock || 0,
                valorInventarioMXN: Number((resumenInventario.valorInventarioMXN || 0).toFixed(2)),
                productosBajoStock,
                totalUsuarios
            }
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { obtenerEstadisticas };
