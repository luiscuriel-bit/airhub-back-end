"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandler = void 0;
const responseHandler_1 = require("../utils/responseHandler");
const globalErrorHandler = (err, req, res, next) => {
    console.error('--- ERROR LOG ---');
    console.error(err);
    let statusCode = err.statusCode || 500;
    let message = err.message || 'An unknown error occurred.';
    // Handle Mongoose Validation Errors
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Invalid input data. Please check your fields.';
    }
    // Handle Mongo Duplicate Key Errors (e.g. unique: true)
    if (err.code === 11000) {
        statusCode = 400;
        message = 'Duplicate field value entered.';
    }
    return (0, responseHandler_1.sendError)(res, statusCode, err);
};
exports.globalErrorHandler = globalErrorHandler;
