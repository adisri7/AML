import express from "express"
const router = express.Router();
import mlController from "../controllers/mlController.js"
import { getTransactionById } from "../controllers/transcontroller.js";

// Route for ML predictions
router.post('/predict', mlController.predict);

export const mlRoutes = router; 