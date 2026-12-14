"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = void 0;
const flight_1 = __importDefault(require("../models/flight"));
const booking_1 = __importDefault(require("../models/booking"));
const user_1 = __importDefault(require("../models/user"));
const responseHandler_1 = require("../utils/responseHandler");
const getStats = async (req, res) => {
    const [totalFlights, totalBookings, totalUsers, flights] = await Promise.all([
        flight_1.default.countDocuments(),
        booking_1.default.countDocuments(),
        user_1.default.countDocuments(),
        flight_1.default.find(),
    ]);
    let totalRevenue = 0;
    let totalCapacity = 0;
    let totalOccupiedSeats = 0;
    flights.forEach(flight => {
        const bookingsForThisFlight = flight.passengers.length;
        totalRevenue += bookingsForThisFlight * flight.price;
        totalCapacity += (flight.availableSeats + bookingsForThisFlight);
        totalOccupiedSeats += bookingsForThisFlight;
    });
    const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupiedSeats / totalCapacity) * 100) : 0;
    return (0, responseHandler_1.sendSuccess)(res, 200, {
        totalFlights,
        totalBookings,
        totalUsers,
        totalRevenue,
        occupancyRate,
    });
};
exports.getStats = getStats;
