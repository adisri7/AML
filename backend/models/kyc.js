import mongoose from "mongoose";
const KYCSchema = new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    idType: {
      type: String,
      enum: ['passport', 'driving_license', 'national_id'],
      required: true
    },
    idNumber: {
      type: String,
      required: true
    },
    idDocumentHash: {
      type: String,
      required: true
    },
    addressProofHash: {
      type: String,
      required: true
    },
    dateOfBirth: {
      type: Date,
      required: true
    },
    nationality: {
      type: String,
      required: true
    },
    residenceAddress: {
      type: String,
      required: true
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    verificationNotes: {
      type: String
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    blockchainVerification: {
      type: String
    }
  }, { timestamps: true });
  
  export const KYC = mongoose.model('KYC', KYCSchema);