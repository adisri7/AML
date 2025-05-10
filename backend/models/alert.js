import mongoose  from "mongoose";
const AlertSchema = new mongoose.Schema({
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    alertType: {
      type: String,
      enum: ['large_transaction', 'unusual_pattern', 'high_risk_entity', 'velocity', 'structured_transaction'],
      required: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    },
    description: {
      type: String,
      required: true
    },
    mlConfidence: {
      type: Number
    },
    status: {
      type: String,
      enum: ['new', 'under_investigation', 'false_positive', 'confirmed', 'reported'],
      default: 'new'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sarReportId: {
      type: String
    },
    resolutionNotes: {
      type: String
    }
  }, { timestamps: true });
  
  export const Alert = mongoose.model('Alert', AlertSchema);