import {rateLimit} from 'express-rate-limit'
export const apiLimiter=rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: {
      message: 'Too many requests from this IP, please try again after 15 minutes'
    }
})
export const authLimiter=rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many login attempts from this IP, please try again after 15 minutes'
  }
})
export const transactionLimiter=rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50, // limit each IP to 50 transaction requests per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: 'Transaction limit reached, please try again after an hour'
    }
})
export const kycLimiter=rateLimit({
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
    max: 5, // limit each IP to 5 KYC submissions per day
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: 'Too many KYC submission attempts, please try again tomorrow'
    }
})