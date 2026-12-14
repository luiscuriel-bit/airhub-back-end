import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app'

describe('Auth API', () => {
    describe('POST /auth/signup', () => {
        it('should return 201 for a newly registered user', async () => {
            const res = await request(app).post('/auth/signup').send({
                username: 'luiscuriel',
                firstName: 'Luis',
                lastName: 'Curiel',
                email: 'luisfcurields@testing.com',
                password: 'olakase',
            });
            expect(res.status).toBe(201);
        });

        it('should not allow to assign an admin role', async () => {
            const res = await request(app).post('/auth/signup').send({
                username: 'luiscurielito',
                firstName: 'Luis',
                lastName: 'Curiel',
                email: 'luisfcurields@testing.com',
                password: 'olakase',
                role: 'admin'
            });
            expect(res.status).toBe(201);
            expect(res.body.data.role).toBe('passenger');
        });

        it('should not allow to create a duplicate username', async () => {
            const user = {
                username: 'luiscurielito',
                firstName: 'Luis',
                lastName: 'Curiel',
                email: 'luisfcurields@testing.com',
                password: 'olakase',
                role: 'admin'
            };
            const first = await request(app).post('/auth/signup').send(user);
            expect(first.status).toBe(201);

            const duplicate = await request(app).post('/auth/signup').send({ ...user, email: 'luisfcurields2@testing.com' });
            expect(duplicate.status).toBe(400);
        });
    });

    describe('POST /auth/signin', () => {
        it('should not sign in with the wrong password', async() => {
            const user = await request(app).post('/auth/signup').send({
                username: 'luiscurielito',
                firstName: 'Luis',
                lastName: 'Curiel',
                email: 'luisfcurields@testing.com',
                password: 'olakase',
                role: 'admin'
            });
            expect(user.status).toBe(201);
            const res = await request(app).post('/auth/signin').send({username:'luiscurielito', password: 'olakase2'});
            expect(res.status).toBe(401);
        });
    });
});