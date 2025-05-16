import express from 'express';
import { authenticatecookie, authorizeRoles } from '../middlewares/authmiddleware.js';
import { createTransaction, getTransactionById, getTransactions, getTransactionStats, getUserTransactions, verifyBlockchainIntegrity } from '../controllers/transcontroller.js';

const router = express.Router();

// Define specific routes first
router.get('/stats', authenticatecookie, authorizeRoles(['admin', 'compliance_officer']), getTransactionStats);
router.get('/user/:userId', authenticatecookie, getUserTransactions);

// Define general routes after specific ones
router.get('/', authenticatecookie, getTransactions);
router.get('/:id', authenticatecookie, getTransactionById);
router.post('/create', authenticatecookie, createTransaction);
router.post('/:id/verify-blockchain', authenticatecookie, verifyBlockchainIntegrity);

export const transactionrouter=router;