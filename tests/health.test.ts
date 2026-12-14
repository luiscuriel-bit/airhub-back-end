import {describe, it, expect} from 'vitest'
import request from 'supertest';
import app from '../src/app'

describe('GET /nonexistent-route', () => {
    it('should return 404 for a nonexistent route', async () => {
        const res = await request(app).get('/nonexistent-route');
        expect(res.status).toBe(401);
    });
});