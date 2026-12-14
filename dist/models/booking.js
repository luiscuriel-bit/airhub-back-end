"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
;
const bookingSchema = new mongoose_1.default.Schema({
    flight: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Flight',
        required: true,
    },
    passenger: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    seatNumber: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['confirmed', 'canceled'],
        default: 'confirmed',
    },
}, {
    timestamps: true
});
exports.default = mongoose_1.default.model('Booking', bookingSchema);
