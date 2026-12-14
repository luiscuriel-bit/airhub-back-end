import {MongoMemoryServer} from 'mongodb-memory-server';
import mongoose from 'mongoose';
import {beforeAll, afterAll, afterEach} from 'vitest';

let mongoServer: MongoMemoryServer;

process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri);
});

afterEach(async () => {
    if (mongoose.connection.db){
        const collections = await mongoose.connection.db.collections();
        for (const collection of collections){
            await collection.deleteMany({});
        }
    }
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});