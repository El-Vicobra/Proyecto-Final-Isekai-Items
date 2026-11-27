const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const sanitizeInPlace = (target) => {
    if (!target || typeof target !== 'object') {
        return;
    }

    if (Array.isArray(target)) {
        for (const item of target) {
            sanitizeInPlace(item);
        }
        return;
    }

    for (const key of Object.keys(target)) {
        if (key.startsWith('$') || key.includes('.') || FORBIDDEN_KEYS.has(key)) {
            delete target[key];
            continue;
        }

        const value = target[key];
        if (value && typeof value === 'object') {
            sanitizeInPlace(value);
        }
    }
};

// Elimina recursivamente operadores NoSQL ($ y .) en req.body y req.params sin reasignar propiedades de Express
const sanitizeNoSQL = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        sanitizeInPlace(req.body);
    }

    if (req.params && typeof req.params === 'object') {
        sanitizeInPlace(req.params);
    }

    return next();
};

module.exports = sanitizeNoSQL;
