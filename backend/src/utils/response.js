const successResponse = (res, message, data = null, status = 200) => {
    return res.status(status).json({
        ok: true,
        message,
        data
    });
};

const errorResponse = (res, message, error = null, status = 500) => {
    return res.status(status).json({
        ok: false,
        message,
        error
    });
};

module.exports = {
    successResponse,
    errorResponse
};
