import express from 'express';
import { getCurrentUser, login, logout, register } from '../controllers/authcontroller.js';
import { authenticatecookie } from '../middlewares/authmiddleware.js';
const router=express.Router();
router.post('/register',register)
router.post('/login',login);
router.get('/current',authenticatecookie,getCurrentUser);
router.post('/logout',authenticatecookie,logout);
export const authrouter=router;