import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import {connectDb} from './db/index.js';
import { authrouter } from './routes/authroutes.js';
import { alertrouter } from './routes/alertroutes.js';
import { kycrouter } from './routes/kycroutes.js';
import { userrouter } from './routes/userroutes.js';
import { transactionrouter } from './routes/transactionroutes.js';
import { blockchainservice } from './services/blockchainservice.js';
import cookieParser from 'cookie-parser';
import {mlRoutes} from './routes/mlRoutes.js';

const app=express();
app.use(cors({
  origin: 'http://localhost:8080',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}))
app.use(cookieParser());
connectDb();
app.use('/api/transactions', transactionrouter);
app.use('/api/users', userrouter);
app.use('/api/kyc', kycrouter);
app.use('/api/alerts', alertrouter);
app.use('/api/auth',authrouter);
app.use('/api/ml', mlRoutes);
blockchainservice.initializeBlockchain();
app.listen(5000,()=>{
    console.log('Server started on port 5000')
})