import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import Flight from '../src/models/flight';
import Booking from '../src/models/booking';
import User from '../src/models/user';

describe('AUD-CONC-01 - Booking Race Condition', () => {
    describe('POST /bookings', () => {
        it('should allow only one booking for one available seat', async () => {
            const signupRes = await request(app)
                .post('/auth/signup')
                .send({
                    username: 'luiscurielito',
                    firstName: 'Luis',
                    lastName: 'Curiel',
                    email: 'luisfcurields@testing.com',
                    password: 'olakase',
                    role: 'admin'
                });

            const cookies = signupRes.headers['set-cookie'];

            const flight = await Flight.create({
                flightNumber: 'AE0581',
                origin: 'MBO',
                destination: 'MIA',
                departureTime: new Date('2027-01-15T10:00:00.000Z'),
                arrivalTime: new Date('2027-01-15T14:00:00.000Z'),
                availableSeats: 1,
                status: 'scheduled',
                price: 124,
            });

            const responses = await Promise.all(Array.from({ length: 5 }, () =>
                request(app)
                    .post('/bookings')
                    .set('Cookie', cookies)
                    .send({ flightId: flight._id })
            ));

            expect(responses.filter(r => r.status === 201)).toHaveLength(1);

            expect(responses.filter(r => r.status === 409)).toHaveLength(4);

            const updatedFlight = await Flight.findById(flight._id);
            expect(updatedFlight?.availableSeats).toBe(0);
        });
    });
});

describe('IDOR - DELETE /bookings/:bookingId', () => {
    describe('AUD-SEC-02 - IDOR', () => {
        it('should return 403 when another user tries to delete a booking', async () => {
            const first = await request(app)
                .post('/auth/signup')
                .send({
                    username: 'luiscurielito',
                    firstName: 'Luis',
                    lastName: 'Curiel',
                    email: 'luisfcurields@testing.com',
                    password: 'olakase',
                });
            const second = await request(app)
                .post('/auth/signup')
                .send({
                    username: 'luiscurielito2',
                    firstName: 'Luis',
                    lastName: 'Curiel',
                    email: 'luisfcurields2@testing.com',
                    password: 'olakase',
                });

            const firstCookies = first.headers['set-cookie'];
            const secondCookies = second.headers['set-cookie'];

            const flight = await Flight.create({
                flightNumber: 'AE0581',
                origin: 'MBO',
                destination: 'MIA',
                departureTime: new Date('2027-01-15T10:00:00.000Z'),
                arrivalTime: new Date('2027-01-15T14:00:00.000Z'),
                availableSeats: 100,
                status: 'scheduled',
                price: 124,
            });

            const booking = await request(app)
                .post('/bookings')
                .set('Cookie', firstCookies)
                .send({ flightId: flight._id });

            const response = await request(app)
                .delete(`/bookings/${booking.body.data._id}`)
                .set('Cookie', secondCookies)

            expect(response.status).toBe(403);
        });
    });

    describe('AUD-CONC-02', () => {
        it('should return 200 and delete the user', async () => {
            const user = await request(app)
                .post('/auth/signup')
                .send({
                    username: 'luiscurielito',
                    firstName: 'Luis',
                    lastName: 'Curiel',
                    email: 'luisfcurields@testing.com',
                    password: 'olakase',
                });

            const cookies = user.headers['set-cookie'];

            const flight = await Flight.create({
                flightNumber: 'AE0581',
                origin: 'MBO',
                destination: 'MIA',
                departureTime: new Date('2027-01-15T10:00:00.000Z'),
                arrivalTime: new Date('2027-01-15T14:00:00.000Z'),
                availableSeats: 100,
                status: 'scheduled',
                price: 124,
            });

            const booking = await request(app)
                .post('/bookings')
                .set('Cookie', cookies)
                .send({ flightId: flight._id });

            const response = await request(app)
                .delete(`/bookings/${booking.body.data._id}`)
                .set('Cookie', cookies)

            expect(response.status).toBe(200);
            expect(await Booking.findById(booking.body.data._id)).toBeNull();

            const updatedFlight = await Flight.findById(flight._id);
            expect(updatedFlight?.availableSeats).toBe(100)
            expect(updatedFlight?.passengers).not.toContain(user.body.data._id);
            const updatedUser = await User.findById(user.body.data._id);
            expect(updatedUser?.bookings).not.toContain(booking.body.data._id);
        });
    });
});

describe('IDOR - GET /bookings/:bookingId', () => {
    it('should return 403 when another user tries to get a booking', async () => {
        const first = await request(app)
            .post('/auth/signup')
            .send({
                username: 'luiscurielito',
                firstName: 'Luis',
                lastName: 'Curiel',
                email: 'luisfcurields@testing.com',
                password: 'olakase',
            });
        const second = await request(app)
            .post('/auth/signup')
            .send({
                username: 'luiscurielito2',
                firstName: 'Luis',
                lastName: 'Curiel',
                email: 'luisfcurields2@testing.com',
                password: 'olakase',
            });

        const firstCookies = first.headers['set-cookie'];
        const secondCookies = second.headers['set-cookie'];

        const flight = await Flight.create({
            flightNumber: 'AE0581',
            origin: 'MBO',
            destination: 'MIA',
            departureTime: new Date('2027-01-15T10:00:00.000Z'),
            arrivalTime: new Date('2027-01-15T14:00:00.000Z'),
            availableSeats: 100,
            status: 'scheduled',
            price: 124,
        });

        const booking = await request(app)
            .post('/bookings')
            .set('Cookie', firstCookies)
            .send({ flightId: flight._id });

        const bookingQuery = await request(app)
            .get(`/bookings/${booking.body.data._id}`)
            .set('Cookie', secondCookies);
            
        expect(bookingQuery.status).toBe(403);
    });
});
