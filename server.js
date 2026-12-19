require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db.js');
const cors = require('cors');

const UserRouter = require('./routers/userRouter.js');
const WorkerRouter = require('./routers/workerRouter.js');
const OtpRouter = require('./routers/otpRouter.js');
const AdminRouter = require('./routers/adminRouter.js');
const ServiceRouter = require('./routers/serviceRouter.js');
const BookingRouter = require('./routers/bookingRouter.js');
const ComplaintRouter = require('./routers/complaintRouter.js');

const app = express();

// 1. CORS Configuration
const allowedOrigins = [
  'https://service-frontend-rouge.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  "https://localhost",     // Capacitor Android ऐप के लिए (https)
  "http://localhost",      // अगर कभी http से चले तो
  "capacitor://localhost"
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like Postman, mobile apps, curl)
    if (!origin) return callback(null, true);

    // Trailing slash हटाकर चेक करें
    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // 500 error फेंकने के बजाय साफ reject करें
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
};

// Apply CORS before all routes (handles OPTIONS preflight automatically in Express 5)
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Serverless-safe DB Connection Middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB Connection Error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
    });
  }
});

app.get('/', (req, res) => {
  res.json({ success: true, message: 'QuickFix Backend Working' });
});

// Mount All Routers
app.use('/user', UserRouter);
app.use('/worker', WorkerRouter);
app.use('/otp', OtpRouter);
app.use('/admin', AdminRouter);
app.use('/services', ServiceRouter);
app.use('/bookings', BookingRouter);
app.use('/complaints', ComplaintRouter);

// 404 Handler (JSON response instead of HTML)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Export for Vercel Serverless Functions
module.exports = app;

// Only listen locally (Vercel sets process.env.VERCEL = '1')
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on : http://localhost:${PORT}`);
  });
}