import express, { type Application, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { config } from './config';
import symptomCheckerRoutes from './routes/symptomCheckerRoutes';
import prescriptionRoutes from './routes/prescriptionRoutes';

const app: Application = express();
const port = config.port;

// Middleware
app.use(cors()); // Enable CORS for all routes (configure appropriately for production)
// fix: Cast middleware to 'any' to resolve type overload issue.
app.use(express.json() as any); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }) as any); // Parse URL-encoded request bodies

// Basic Logging Middleware (can be expanded with a library like Morgan or Winston)
// fix: Removed explicit types from middleware parameters to rely on Express's type inference.
app.use((req, res, next) => {
  if (config.logLevel === 'debug' || config.logLevel === 'info') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

// API Routes
app.use('/api/symptom-checker', symptomCheckerRoutes);
app.use('/api/prescription', prescriptionRoutes);
// Add more top-level route groups here (e.g., /api/patient, /api/appointment)

// Root Endpoint (for health check or basic info)
// fix: Removed explicit types from route handler parameters to rely on Express's type inference.
app.get('/', (req, res) => {
  res.send('Primary Care AI Assistant API is running!');
});

// Global Error Handler (simple example)
// fix: Removed explicit types from middleware parameters to rely on Express's type inference.
app.use((err: Error, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

// Start Server
app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
  if (!config.geminiApiKey) {
      console.warn("***************************************************************************");
      console.warn("WARNING: GEMINI API KEY IS NOT SET in .env file.");
      console.warn("The AI functionalities of this API will not work without a valid API_KEY.");
      console.warn("Please create a .env file from .env.example and add your API_KEY.");
      console.warn("***************************************************************************");
  } else {
      console.log("Gemini API Key found. AI services should be operational.");
  }
});
