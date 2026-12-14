"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchFlights = exports.deleteFlight = exports.updateFlight = exports.createFlight = exports.getFlightById = exports.getAllflights = void 0;
const flight_1 = __importDefault(require("../models/flight"));
const responseHandler_1 = require("../utils/responseHandler");
const getAllflights = async (req, res) => {
    const flights = await flight_1.default.find();
    return (0, responseHandler_1.sendSuccess)(res, 200, flights);
};
exports.getAllflights = getAllflights;
const getFlightById = async (req, res) => {
    const flight = await flight_1.default.findById(req.params.flightId);
    if (!flight) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('Flight not found'));
    }
    return (0, responseHandler_1.sendSuccess)(res, 200, flight);
};
exports.getFlightById = getFlightById;
const createFlight = async (req, res) => {
    const { flightNumber, origin, destination, departureTime, arrivalTime, availableSeats, status, price } = req.body;
    const newFlight = await flight_1.default.create({ flightNumber, origin, destination, departureTime, arrivalTime, availableSeats, status, price });
    req.app.get('io').emit('flight:created', newFlight);
    return (0, responseHandler_1.sendSuccess)(res, 201, newFlight);
};
exports.createFlight = createFlight;
const updateFlight = async (req, res) => {
    const updatedFlight = await flight_1.default.findByIdAndUpdate(req.params.flightId, req.body, {
        new: true, runValidators: true,
    });
    if (!updatedFlight) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('Flight not found'));
    }
    req.app.get('io').emit('flight:updated', updatedFlight);
    return (0, responseHandler_1.sendSuccess)(res, 200, updatedFlight);
};
exports.updateFlight = updateFlight;
const deleteFlight = async (req, res) => {
    const id = req.params.flightId;
    const deletedFlight = await flight_1.default.findByIdAndDelete(id);
    if (!deletedFlight) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('Flight not found.'));
    }
    req.app.get('io').emit('flight:deleted', id);
    return (0, responseHandler_1.sendSuccess)(res, 200, { message: 'Flight successfully deleted.' });
};
exports.deleteFlight = deleteFlight;
const searchFlights = async (req, res) => {
    const query = { ...req.body };
    if (query.departureStart || query.departureEnd) {
        const departureQuery = {};
        if (query.departureStart) {
            const start = new Date(query.departureStart);
            start.setHours(0, 0, 0, 0); // Start of day
            departureQuery.$gte = start;
        }
        if (query.departureEnd) {
            const end = new Date(query.departureEnd);
            end.setHours(23, 59, 59, 999); // End of day
            departureQuery.$lte = end;
        }
        query.departureTime = departureQuery;
        delete query.departureStart;
        delete query.departureEnd;
    }
    const flights = await flight_1.default.find(query);
    if (!flights.length) {
        return (0, responseHandler_1.sendError)(res, 404, new Error('No flights match your criteria.'));
    }
    return (0, responseHandler_1.sendSuccess)(res, 200, flights);
};
exports.searchFlights = searchFlights;
