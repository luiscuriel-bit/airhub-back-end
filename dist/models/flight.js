"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
;
const flightSchema = new mongoose_1.default.Schema({
    flightNumber: {
        type: String,
        required: true,
        trim: true,
    },
    origin: {
        type: String,
        required: true,
        trim: true,
    },
    destination: {
        type: String,
        required: true,
        trim: true,
    },
    departureTime: {
        type: Date,
        required: true,
    },
    arrivalTime: {
        type: Date,
        required: true,
    },
    availableSeats: {
        type: Number,
        required: true,
        min: 0,
        max: 1000,
    },
    status: {
        type: String,
        enum: ['scheduled', 'delayed', 'canceled', 'completed'],
        default: 'scheduled',
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    passengers: [{
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'User',
        }],
    staff: [{
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'User',
        }],
}, {
    timestamps: true,
});
exports.default = mongoose_1.default.model('Flight', flightSchema);
