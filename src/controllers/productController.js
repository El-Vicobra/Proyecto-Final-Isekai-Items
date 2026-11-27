const Product = require('../models/Product');

const SORT_OPTIONS = {
    newest: { createdAt: -1 },
    price_asc: { precio: 1 },
    price_desc: { precio: -1 },
    name_asc: { nombre: 1 }
};

const escapeRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Lista productos con paginación, filtros dinámicos y ordenamiento en MongoDB
const obtenerProductos = async (req, res, next) => {
    try {
        const page = req.query.page ? Number.parseInt(req.query.page, 10) : 1;
        const limit = req.query.limit ? Number.parseInt(req.query.limit, 10) : 6;
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.search && req.query.search.trim() !== '') {
            const safePattern = escapeRegex(req.query.search.trim());
            const regex = { $regex: safePattern, $options: 'i' };
            filter.$or = [{ nombre: regex }, { descripcion: regex }];
        }

        if (req.query.minPrice !== undefined && req.query.minPrice !== '') {
            filter.precio = { ...(filter.precio || {}), $gte: Number(req.query.minPrice) };
        }

        if (req.query.maxPrice !== undefined && req.query.maxPrice !== '') {
            filter.precio = { ...(filter.precio || {}), $lte: Number(req.query.maxPrice) };
        }

        if (req.query.inStock === 'true') {
            filter.stock = { $gt: 0 };
        }

        const sortKey = req.query.sort || 'newest';
        const sortCriteria = SORT_OPTIONS[sortKey] || SORT_OPTIONS.newest;

        const [productos, total] = await Promise.all([
            Product.find(filter).sort(sortCriteria).skip(skip).limit(limit),
            Product.countDocuments(filter)
        ]);

        const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

        return res.status(200).json({
            ok: true,
            message: 'Productos obtenidos exitosamente.',
            data: productos,
            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        return next(error);
    }
};

const obtenerProductoPorId = async (req, res, next) => {
    try {
        const producto = await Product.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                ok: false,
                message: 'Producto no encontrado.'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Producto obtenido correctamente.',
            data: producto
        });
    } catch (error) {
        return next(error);
    }
};

// Crea un producto vinculando su autoría (creadoPor) al ID del token autenticado
const crearProducto = async (req, res, next) => {
    try {
        const { nombre, descripcion, precio, stock } = req.body;

        const nuevoProducto = await Product.create({
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precio: Number(precio),
            stock: stock !== undefined ? Number(stock) : 0,
            creadoPor: req.user ? req.user.id : null
        });

        return res.status(201).json({
            ok: true,
            message: 'Producto creado exitosamente.',
            data: nuevoProducto
        });
    } catch (error) {
        return next(error);
    }
};

// Filtra explícitamente los campos permitidos para prevenir mass assignment
const actualizarProducto = async (req, res, next) => {
    try {
        const camposActualizados = {};
        if (req.body.nombre !== undefined) camposActualizados.nombre = req.body.nombre.trim();
        if (req.body.descripcion !== undefined) camposActualizados.descripcion = req.body.descripcion.trim();
        if (req.body.precio !== undefined) camposActualizados.precio = Number(req.body.precio);
        if (req.body.stock !== undefined) camposActualizados.stock = Number(req.body.stock);

        const productoActualizado = await Product.findByIdAndUpdate(
            req.params.id,
            camposActualizados,
            { new: true, runValidators: true }
        );

        if (!productoActualizado) {
            return res.status(404).json({
                ok: false,
                message: 'Producto no encontrado.'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Producto actualizado exitosamente.',
            data: productoActualizado
        });
    } catch (error) {
        return next(error);
    }
};

const eliminarProducto = async (req, res, next) => {
    try {
        const productoEliminado = await Product.findByIdAndDelete(req.params.id);

        if (!productoEliminado) {
            return res.status(404).json({
                ok: false,
                message: 'Producto no encontrado.'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Producto eliminado exitosamente.',
            data: productoEliminado
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};
