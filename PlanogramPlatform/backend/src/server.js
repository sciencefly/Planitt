import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '../.env');



dotenv.config({ path: envPath });

const { default: app } = await import('./app.js');

const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGO_URI;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
}

if (!mongoUri) {
    throw new Error('MONGO_URI is missing in .env');
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a random secret of at least 32 characters.');
}

await mongoose.connect(mongoUri);
console.log('Connected to MongoDB');

const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Planogram Platform Backend listening on port ${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
        server.close(async () => {
            await mongoose.disconnect();
            process.exit(0);
        });
    });
}
