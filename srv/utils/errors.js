function reject(req, statusCode, code, message, target = null, details = []) {
    return req.reject({
        status: statusCode,
        code,
        message,
        target,
        details
    });
}

function badRequest(req, code, message, target = null, details = []) {
    return reject(req, 400, code, message, target, details);
}

function notFound(req, code, message, target = null, details = []) {
    return reject(req, 404, code, message, target, details);
}

function forbidden(req, code, message, target = null, details = []) {
    return reject(req, 403, code, message, target, details);
}

function conflict(req, code, message, target = null, details = []) {
    return reject(req, 409, code, message, target, details);
}

function technical(req, message = 'Une erreur technique est survenue. Veuillez réessayer ou contacter l’administrateur.') {
    return reject(
        req,
        500,
        'TECHNICAL_ERROR',
        message
    );
}

module.exports = {
    badRequest,
    notFound,
    forbidden,
    conflict,
    technical
};