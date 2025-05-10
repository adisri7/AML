import express from 'express';
import { authenticatecookie, authorizeRoles } from '../middlewares/authmiddleware.js';
import { createTransaction, getTransactionById, getTransactions, getTransactionStats, getUserTransactions, verifyBlockchainIntegrity } from '../controllers/transcontroller.js';
const router=express.Router();
router.get('/transactions',authenticatecookie,getTransactions)
router.get('/:id',authenticatecookie,getTransactionById);
router.post('/',authenticatecookie,createTransaction);
router.get('/user/:userId',authenticatecookie,getUserTransactions);
router.get('/stats',authenticatecookie,authorizeRoles(['admin', 'compliance_officer']),getTransactionStats);
router.post('/:id/verify-blockchain',authenticatecookie,authorizeRoles(['admin', 'compliance_officer']),verifyBlockchainIntegrity);
export const transactionrouter=router;