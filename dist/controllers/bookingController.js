"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBooking = exports.getBookingById = exports.getAllBookings = exports.createBooking = void 0;
const booking_1 = __importDefault(require("../models/booking"));
const flight_1 = __importDefault(require("../models/flight"));
const user_1 = __importDefault(require("../models/user"));
const responseHandler_1 = require("../utils/responseHandler");
const createBooking = async (req, res) => {
    const { flightId } = req.body;
    if (!flightId) {
        return (0, responseHandler_1.sendError)(res, 400, new Error('Flight ID is required.'));
    }
    const flight = await flight_1.default.findById(flightId);
    if (!flight) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('Flight not found.'));
    }
    if (flight.availableSeats <= 0) {
        return (0, responseHandler_1.sendError)(res, 409, new Error('No available seats on this flight.'));
    }
    const booking = await booking_1.default.create({
        flight: flight._id,
        passenger: req.user._id,
        seatNumber: (flight.passengers.length + 1).toString(),
    });
    flight.passengers.push(req.user._id);
    flight.availableSeats -= 1;
    await flight.save();
    req.app.get('io').emit('flight:updated', flight);
    await user_1.default.findByIdAndUpdate(req.user._id, { $push: { bookings: booking._id } }, { new: true });
    return (0, responseHandler_1.sendSuccess)(res, 201, booking);
};
exports.createBooking = createBooking;
const getAllBookings = async (req, res) => {
    const bookings = await booking_1.default.find({ passenger: req.user._id })
        .populate('flight')
        .populate('passenger');
    return (0, responseHandler_1.sendSuccess)(res, 200, bookings);
};
exports.getAllBookings = getAllBookings;
const getBookingById = async (req, res) => {
    const booking = await booking_1.default.findById(req.params.bookingId)
        .populate('flight')
        .populate('passenger');
    if (!booking) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('Booking not found.'));
    }
    return (0, responseHandler_1.sendSuccess)(res, 200, booking);
};
exports.getBookingById = getBookingById;
const deleteBooking = async (req, res) => {
    const booking = await booking_1.default.findByIdAndDelete(req.params.bookingId);
    if (!booking) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('Booking not found.'));
    }
    return (0, responseHandler_1.sendSuccess)(res, 200, booking);
};
exports.deleteBooking = deleteBooking;
