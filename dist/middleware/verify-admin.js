"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = verifyAdmin;
const responseHandler_1 = require("../utils/responseHandler");
function verifyAdmin(req, res, next) {
    const user = req.user;
    if (!user || user.role !== 'admin') {
        return (0, responseHandler_1.sendError)(res, 403, new Error('Access denied. Admin privileges are required.'));
    }
    next();
}
;
