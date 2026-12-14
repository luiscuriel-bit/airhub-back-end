"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = verifyToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const responseHandler_1 = require("../utils/responseHandler");
function verifyToken(req, res, next) {
    const token = req.cookies.accessToken;
    if (!token) {
        return (0, responseHandler_1.sendError)(res, 401, new Error('Access denied. No token provided.'));
    }
    jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return (0, responseHandler_1.sendError)(res, 403, new Error(err.name === 'TokenExpiredError'
                ? 'Login expired. Please, log in again.'
                : 'Invalid token.'));
        }
        req.user = decoded; // Attach decoded user info to request
        next();
    });
}
;
