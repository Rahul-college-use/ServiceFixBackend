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

// Connect Database
connectDB();

// CORS Configuration (Local Vite + Deployed Frontend)
const allowedOrigins = [
  'https://service-frontend-rouge.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like Postman, mobile apps, curl)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
};

// Apply CORS before all routes
app.use(cors(corsOptions));
// Handle preflight OPTIONS requests explicitly
app.options('/(*)', cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

// Only listen locally (Vercel handles the server automatically)
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on : http://localhost:${PORT}`);
  });
}