const express = require('express');
const { body, param, query } = require('express-validator');
const {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

const idParamValidation = [
    param('id')
        .isMongoId()
        .withMessage('El ID del producto no es un ObjectId válido.')
];

const listProductsValidation = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('El parámetro page debe ser un entero mayor o igual a 1.'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('El parámetro limit debe ser un entero entre 1 y 50.'),
    query('search')
        .optional()
        .isString()
        .withMessage('El parámetro search debe ser texto.')
        .trim()
        .isLength({ max: 120 })
        .withMessage('El parámetro search no puede exceder 120 caracteres.'),
    query('minPrice')
        .optional({ values: 'falsy' })
        .isFloat({ min: 0 })
        .withMessage('El parámetro minPrice debe ser un número mayor o igual a 0.'),
    query('maxPrice')
        .optional({ values: 'falsy' })
        .isFloat({ min: 0 })
        .withMessage('El parámetro maxPrice debe ser un número mayor o igual a 0.')
        .custom((maxVal, { req }) => {
            if (req.query.minPrice !== undefined && req.query.minPrice !== '') {
                const minNum = Number(req.query.minPrice);
                const maxNum = Number(maxVal);
                if (!Number.isNaN(minNum) && !Number.isNaN(maxNum) && maxNum < minNum) {
                    throw new Error('El parámetro maxPrice no puede ser menor que minPrice.');
                }
            }
            return true;
        }),
    query('inStock')
        .optional()
        .isIn(['true', 'false'])
        .withMessage('El parámetro inStock debe ser "true" o "false".'),
    query('sort')
        .optional()
        .isIn(['newest', 'price_asc', 'price_desc', 'name_asc'])
        .withMessage('El parámetro sort debe ser newest, price_asc, price_desc o name_asc.')
];

const createProductValidation = [
    body('nombre')
        .isString()
        .withMessage('El nombre del producto debe ser texto.')
        .trim()
        .notEmpty()
        .withMessage('El nombre del producto es obligatorio.')
        .isLength({ min: 2, max: 120 })
        .withMessage('El nombre debe tener entre 2 y 120 caracteres.'),
    body('descripcion')
        .isString()
        .withMessage('La descripción debe ser texto.')
        .trim()
        .notEmpty()
        .withMessage('La descripción es obligatoria.')
        .isLength({ min: 3, max: 500 })
        .withMessage('La descripción debe tener entre 3 y 500 caracteres.'),
    body('precio')
        .notEmpty()
        .withMessage('El precio es obligatorio.')
        .isFloat({ min: 0 })
        .withMessage('El precio debe ser un número mayor o igual a 0.'),
    body('stock')
        .optional()
        .isInt({ min: 0 })
        .withMessage('El stock debe ser un número entero mayor o igual a 0.')
];

const updateProductValidation = [
    ...idParamValidation,
    body('nombre')
        .optional()
        .isString()
        .withMessage('El nombre debe ser texto.')
        .trim()
        .notEmpty()
        .withMessage('El nombre no puede estar vacío.')
        .isLength({ min: 2, max: 120 })
        .withMessage('El nombre debe tener entre 2 y 120 caracteres.'),
    body('descripcion')
        .optional()
        .isString()
        .withMessage('La descripción debe ser texto.')
        .trim()
        .notEmpty()
        .withMessage('La descripción no puede estar vacía.')
        .isLength({ min: 3, max: 500 })
        .withMessage('La descripción debe tener entre 3 y 500 caracteres.'),
    body('precio')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('El precio debe ser un número mayor o igual a 0.'),
    body('stock')
        .optional()
        .isInt({ min: 0 })
        .withMessage('El stock debe ser un número entero mayor o igual a 0.'),
    body().custom((value) => {
        const campos = ['nombre', 'descripcion', 'precio', 'stock'];
        const tieneAlguno = campos.some((campo) => value[campo] !== undefined);
        if (!tieneAlguno) {
            throw new Error('Debe enviar al menos un campo válido para actualizar.');
        }
        return true;
    })
];

router.get('/', verificarToken, listProductsValidation, validateRequest, obtenerProductos);
router.get('/:id', verificarToken, idParamValidation, validateRequest, obtenerProductoPorId);
router.post('/', verificarToken, soloAdmin, createProductValidation, validateRequest, crearProducto);
router.put('/:id', verificarToken, soloAdmin, updateProductValidation, validateRequest, actualizarProducto);
router.delete('/:id', verificarToken, soloAdmin, idParamValidation, validateRequest, eliminarProducto);

module.exports = router;
