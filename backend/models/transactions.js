import mongoose from "mongoose";
const transactionSchema = new mongoose.Schema({
    transactionId:{
        type:String,
        required:true,
        unique:true

    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },amount: {
        type: Number,
        required: true
      },
      currency: {
        type: String,
        required: true
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
      status: {
        type: String,
        enum: ['pending', 'completed', 'flagged', 'rejected'],
        default: 'pending'
      },
      riskScore: {
        type: Number,
        default: 0
      },
      blockchainHash: {
        type: String
      },
      metadata: {
        type: Object
      }
},{timestamps:true});
export const Transaction=mongoose.model("Transaction",transactionSchema);