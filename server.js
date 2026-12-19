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

connectDB();

const app = express();

// CORS (Local Vite + Deployed frontend)
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://service-frontend-r32mm14hs-rahul-college-uses-projects.vercel.app",
      "https://service-frontend-rouge.vercel.app",
      "https://service-frontend-rouge.vercel.app/",
      "https://service-frontend-git-main-rahul-college-uses-projects.vercel.app",
      "https://service-frontend-r32mm14hs-rahul-college-uses-projects.vercel.app"
    ],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
  })
);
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on : http://localhost:${PORT}`);
});