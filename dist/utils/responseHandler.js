"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendError = exports.sendSuccess = void 0;
const sendSuccess = (res, statusCode, data = null) => {
    return res.status(statusCode).json({
        success: true,
        data,
        error: null,
    });
};
exports.sendSuccess = sendSuccess;
const sendError = (res, statusCode, error) => {
    return res.status(statusCode).json({
        success: false,
        data: null,
        error: error.message || 'An unknown error occurred.',
    });
};
exports.sendError = sendError;
