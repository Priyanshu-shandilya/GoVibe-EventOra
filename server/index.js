const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);


const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const passwordResetRoutes = require('./routes/passwordReset');
const bookingRoutes = require('./routes/bookings.js');
const eventRoutes = require('./routes/events.js');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/auth', passwordResetRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing in .env');
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (err) {
        console.log('MongoDB Error:', err.message);
        process.exit(1);
    }
};

startServer();