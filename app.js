// 1. Load Environment Variables (Harus paling atas!)
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

// 2. Import Routes
const authRoutes = require('./routes/authRoutes');
const recipeRoutes = require('./routes/recipeRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

// 3. Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Poetracipe DB Connected Successfully'))
    .catch((err) => {
        console.error('❌ DB Connection Error:', err.message);
        process.exit(1); // Berhenti jika gagal koneksi
    });

// 4. Middlewares
app.use(cors({
    origin: true, // Izinkan dari domain manapun (React & Expo)
    credentials: true // Izinkan pengiriman cookies
}));
app.use(express.json()); // Membaca body JSON
app.use(express.urlencoded({ extended: true })); // Membaca form-data sederhana
app.use(cookieParser()); // Untuk fitur "Stay Logged In" via Cookies

// 5. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/users', userRoutes);

// 6. Basic Route untuk cek server
app.get('/', (req, res) => {
    res.status(200).json({
        message: "Welcome to Poetracipe API 👨‍🍳",
        status: "Server is Running"
    });
});

// 7. Handle 404 (Route tidak ditemukan)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// 8. Global Error Handler (Opsional tapi direkomendasikan)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: err.message
    });
});

// 9. Server Port Setup
const PORT = process.env.PORT || 5432;
app.listen(PORT, () => {
    console.log(`
    🚀 Poetracipe Server is flying!
    📡 URL: http://localhost:${PORT}
    🛠️  Environment: ${process.env.NODE_ENV || 'development'}
    `);
});