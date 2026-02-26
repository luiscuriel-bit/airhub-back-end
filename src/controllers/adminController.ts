import { Request, Response } from 'express';
import Flight from '../models/flight';
import Booking from '../models/booking';
import User from '../models/user';
import { sendSuccess } from '../utils/responseHandler';


export const getStats = async (req: Request, res: Response) => {
    const [totalFlights, totalBookings, totalUsers, flights] = await Promise.all([
        Flight.countDocuments(),
        Booking.countDocuments(),
        User.countDocuments(),
        Flight.find(),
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

    return sendSuccess(res, 200, {
        totalFlights,
        totalBookings,
        totalUsers,
        totalRevenue,
        occupancyRate,
    });
};
