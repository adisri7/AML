import mongoose from "mongoose";
const UserSchema = new mongoose.Schema({
    fullName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['client', 'admin', 'compliance_officer'],
      default: 'client'
    },
    kycStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'approved', 'rejected'],
      default: 'not_submitted'
    },
    kycData: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'KYC'
    },
    riskCategory: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    blockchainIdentity: {
      type: String
    }
   
  }, { timestamps: true });
  
 export const User = mongoose.model('User', UserSchema);