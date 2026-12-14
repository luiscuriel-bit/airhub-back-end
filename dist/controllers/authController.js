"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.signout = exports.refreshToken = exports.signin = exports.signup = void 0;
const user_1 = __importDefault(require("../models/user"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const tokenUtils_1 = require("../utils/tokenUtils");
const responseHandler_1 = require("../utils/responseHandler");
const SALT_LENGTH = 12;
const signup = async (req, res) => {
    const existingUser = await user_1.default.findOne({ username: req.body.username });
    if (existingUser) {
        return (0, responseHandler_1.sendError)(res, 400, new Error('Username is already in use.'));
    }
    const { username, firstName, lastName, email, password } = req.body;
    const user = await user_1.default.create({
        username, firstName, lastName, email, role: 'passenger',
        password: await bcrypt_1.default.hash(password, SALT_LENGTH),
    });
    const accessToken = (0, tokenUtils_1.generateAccessToken)(user);
    // Set access token as HttpOnly cookie
    res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    const refreshToken = (0, tokenUtils_1.generateRefreshToken)(user);
    // Set refresh token as HttpOnly cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return (0, responseHandler_1.sendSuccess)(res, 201, {
        _id: user.id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
    });
};
exports.signup = signup;
const signin = async (req, res) => {
    const user = await user_1.default.findOne({ username: req.body.username });
    if (!user) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('User not found.'));
    }
    if (!(await bcrypt_1.default.compare(req.body.password, user.password))) {
        return (0, responseHandler_1.sendError)(res, 401, new Error('Invalid username or password.'));
    }
    const accessToken = (0, tokenUtils_1.generateAccessToken)(user);
    // Set access token as HttpOnly cookie
    res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    const refreshToken = (0, tokenUtils_1.generateRefreshToken)(user);
    // Set refresh token as HttpOnly cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return (0, responseHandler_1.sendSuccess)(res, 200, {
        _id: user.id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
    });
};
exports.signin = signin;
const refreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
        return (0, responseHandler_1.sendError)(res, 401, new Error('Refresh token required'));
    }
    jsonwebtoken_1.default.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
        if (err) {
            return (0, responseHandler_1.sendError)(res, 403, new Error(err.name === 'TokenExpiredError'
                ? 'Login expired. Please, log in again.'
                : 'Invalid token'));
        }
        const user = await user_1.default.findById(decoded._id);
        if (!user) {
            return (0, responseHandler_1.sendError)(res, 404, new Error('User not found.'));
        }
        const accessToken = (0, tokenUtils_1.generateAccessToken)(user);
        // Set access token as HttpOnly cookie
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        const newRefreshToken = (0, tokenUtils_1.generateRefreshToken)(user);
        // Set refresh token as HttpOnly cookie
        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return (0, responseHandler_1.sendSuccess)(res, 200, {
            _id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        });
    });
};
exports.refreshToken = refreshToken;
const signout = (req, res) => {
    res.clearCookie('accessToken', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 0,
    });
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 0,
    });
    return (0, responseHandler_1.sendSuccess)(res, 200, { message: 'Logged out successfully' });
};
exports.signout = signout;
const updateUser = async (req, res) => {
    const { username, firstName, lastName, email } = req.body;
    const userId = req.user._id;
    const updatedUser = await user_1.default.findByIdAndUpdate(userId, { username, firstName, lastName, email }, { new: true, runValidators: true });
    if (!updatedUser) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('User not found.'));
    }
    return (0, responseHandler_1.sendSuccess)(res, 200, updatedUser);
};
exports.updateUser = updateUser;
