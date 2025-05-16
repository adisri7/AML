import { User } from "../models/user.js";
import { Transaction } from "../models/transactions.js";
import { Alert } from "../models/alert.js"; // Make sure Alert is imported
import { mlservice } from "../services/mlservice.js";
import { blockchainservice } from "../services/blockchainservice.js";

export const getTransactions=async(req,res)=>{
  try{
    const { page = 1, limit = 10, status, startDate, endDate, minAmount, maxAmount, sortBy = 'timestamp', sortOrder = 'desc' } = req.query;
    const filter={}
    if(status){
        filter.status=status;
    }
    if (startDate || endDate) {
        filter.timestamp = {};
        if (startDate) filter.timestamp.$gte = new Date(startDate);
        if (endDate) filter.timestamp.$lte = new Date(endDate);
      }
      if (minAmount || maxAmount) {
        filter.amount = {};
        if (minAmount) filter.amount.$gte = Number(minAmount);
        if (maxAmount) filter.amount.$lte = Number(maxAmount);
      }
      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
      const user = await User.findById(req.user.id);
      if(user.role==="client"){
       filter.$or=[
        {senderId:user._id},
        {receiverId:user._id}
       ]
      }
      const transactions = await Transaction.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email')
      .exec();
      const totalTransactions = await Transaction.countDocuments(filter);
      const formattedTransactions = transactions.map(tx => ({
        _id: tx._id,
        transactionId: tx.transactionId,
        senderId: tx.senderId._id,
        senderName: tx.senderId.fullName,
        senderEmail: tx.senderId.email,
        receiverId: tx.receiverId._id,
        receiverName: tx.receiverId.fullName,
        receiverEmail: tx.receiverId.email,
        amount: tx.amount,
        currency: tx.currency,
        timestamp: tx.timestamp,
        status: tx.status,
        riskScore: tx.riskScore,
        blockchainHash: tx.blockchainHash
      }));
      
      res.json({
        transactions: formattedTransactions,
        totalPages: Math.ceil(totalTransactions / limit),
        currentPage: Number(page),
        totalTransactions
      });
    }
    catch(error){
        console.error("Error fetching transactions:", error);
        res.status(500).json({ message: "Server error" });
    }
}

export const getTransactionById=async(req,res)=>{
      try{
        const transaction=await Transaction.findById(req.params.id)
        .populate('senderId', 'fullName email')
        .populate('receiverId', 'fullName email')
        if(!transaction){
            return res.status(404).json({message:"Transaction not found"});
        }
        const user=await User.findById(req.user.id);
        if(user.role=="client" ){
           if(transaction.senderId._id.toString()!==user._id.toString() && transaction.receiverId._id.toString()!==user._id.toString()){
            return res.status(403).json({message:"You are not authorized to view this transaction"});
           }
        }
            
    // Format response
    const formattedTransaction = {
      _id: transaction._id,
      transactionId: transaction.transactionId,
      senderId: transaction.senderId._id,
      senderName: transaction.senderId.fullName,
      senderEmail: transaction.senderId.email,
      receiverId: transaction.receiverId._id,
      receiverName: transaction.receiverId.fullName,
      receiverEmail: transaction.receiverId.email,
      amount: transaction.amount,
      currency: transaction.currency,
      timestamp: transaction.timestamp,
      status: transaction.status,
      riskScore: transaction.riskScore,
      blockchainHash: transaction.blockchainHash,
      metadata: transaction.metadata
    };
    
    // For admins and compliance officers, include related alerts
    if (user.role === 'admin' || user.role === 'compliance_officer') {
      const alerts = await Alert.find({ transactionId: transaction._id });
      formattedTransaction.alerts = alerts;
    }
    
    res.json(formattedTransaction);

      }catch(error){
        console.error('Get transaction by ID error:', error);
        res.status(500).json({ message: 'Error retrieving transaction' });
      }
}

export const createTransaction=async(req,res)=>{
  try{
    const { receiverId, amount, currency, description } = req.body;
    const senderId = req.user.id;
    const sender=await User.findById(senderId);
    const receiver=await User.findById(receiverId);
    if (!sender || !receiver) {
      return res.status(400).json({ message: 'Invalid sender or receiver' });
    }
    if (sender.kycStatus !== 'approved') {
      return res.status(403).json({ message: 'Sender must complete KYC verification before making transactions' });
    }
    
    if (receiver.kycStatus !== 'approved') {
      return res.status(403).json({ message: 'Receiver must complete KYC verification before receiving transactions' });
    }
    const newTransaction = new Transaction({
      transactionId: `TX${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
      senderId,
      receiverId,
      amount,
      currency: currency || 'USD',
      description,
      timestamp: new Date(),
      status: 'pending',
      riskScore: 0 // Will be calculated by ML model
    });
    
    await newTransaction.save();
    const senderHistory=await Transaction.find({
      senderId,
      _id:{$ne:newTransaction._id},
      timestamp:{$lte:newTransaction.timestamp}
    }).sort({timestamp:-1}).limit(10);
    const receiverHistory=await Transaction.find({
      receiverId,
      _id:{$ne:newTransaction._id},
      timestamp:{$lte:newTransaction.timestamp}
    }).sort({timestamp:-1}).limit(10);
    const analysisResult=await mlservice.analyzeTransaction( newTransaction, 
      senderHistory, 
      receiverHistory);
      newTransaction.riskScore = analysisResult.riskScore;
      newTransaction.status = analysisResult.requiresReview ? 'flagged' : 'completed';
      newTransaction.metadata = {
        mlConfidence: analysisResult.anomalyScore,
        unusualTime: analysisResult.unusualTime || false,
        unusualPattern: analysisResult.unusualPattern || false,
        frequencyAnomaly: analysisResult.frequencyAnomaly || false
      };
      
      await newTransaction.save();
      try{
        const blockchainHash=await blockchainservice.recordTransaction(newTransaction);
        newTransaction.blockchainHash=blockchainHash;
        await newTransaction.save();
      }catch(err){
        console.error('Blockchain recording failed:', err);
        // Set to null if blockchain recording fails
      }
      res.status(201).json({
        message: 'Transaction created successfully',
        transaction: {
          _id: newTransaction._id,
          senderId: newTransaction.senderId,
          receiverId: newTransaction.receiverId,
          amount: newTransaction.amount,
          currency: newTransaction.currency,
          timestamp: newTransaction.timestamp,
          status: newTransaction.status,
          riskScore: newTransaction.riskScore,
          blockchainHash: newTransaction.blockchainHash
        },
        requiresReview: analysisResult.requiresReview
      });
  
  }catch(err){
    console.error('Create transaction error:', err);
    res.status(500).json({ message: 'Error creating transaction' });
  }
}

export const getUserTransactions = async (req,res) => {
  try{
    const {userId}=req.params;
    const { page = 1, limit = 10, sortBy = 'timestamp', sortOrder = 'desc' } = req.query;
    const requestingUser = await User.findById(req.user.id);
    if (requestingUser.role === 'client' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Unauthorized to view these transactions' });
    }
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    
    // Find transactions where user is either sender or receiver
    const transactions = await Transaction.find({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    })
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email')
      .exec();
    
    // Get total count for pagination
    const totalTransactions = await Transaction.countDocuments({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    });
    
    // Format response
    const formattedTransactions = transactions.map(tx => ({
      _id: tx._id,
      senderId: tx.senderId._id,
      senderName: tx.senderId.fullName,
      receiverId: tx.receiverId._id,
      receiverName: tx.receiverId.fullName,
      amount: tx.amount,
      currency: tx.currency,
      timestamp: tx.timestamp,
      status: tx.status,
      riskScore: tx.riskScore,
      type: tx.senderId._id.toString() === userId ? 'outgoing' : 'incoming'
    }));
    
    res.json({
      transactions: formattedTransactions,
      totalPages: Math.ceil(totalTransactions / limit),
      currentPage: Number(page),
      totalTransactions
    });
  }catch(err){
    console.error('Get user transactions error:', err);
    res.status(500).json({ message: 'Error retrieving user transactions' });
  }
}

export const getTransactionStats = async (req,res) => {
  try {
    console.log('Starting transaction stats calculation...');
    
    // Get total transactions count
    console.log('Counting total transactions...');
    let totalTransactions;
    try {
      totalTransactions = await Transaction.countDocuments();
      console.log('Total transactions:', totalTransactions);
    } catch (err) {
      console.error('Error counting total transactions:', err);
      throw new Error(`Failed to count total transactions: ${err.message}`);
    }
    
    // Get count by status
    console.log('Calculating status distribution...');
    let statusCounts;
    try {
      statusCounts = await Transaction.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);
      console.log('Status counts:', statusCounts);
    } catch (err) {
      console.error('Error calculating status distribution:', err);
      throw new Error(`Failed to calculate status distribution: ${err.message}`);
    }
    
    const statusStats = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});
    
    // Get risk distribution
    console.log('Calculating risk distribution...');
    let riskDistribution;
    try {
      riskDistribution = await Transaction.aggregate([
        {
          $bucket: {
            groupBy: "$riskScore",
            boundaries: [0, 0.3, 0.6, 0.8, 1.01],
            default: "Other",
            output: {
              count: { $sum: 1 }
            }
          }
        }
      ]);
      console.log('Risk distribution:', riskDistribution);
    } catch (err) {
      console.error('Error calculating risk distribution:', err);
      throw new Error(`Failed to calculate risk distribution: ${err.message}`);
    }
    
    const formattedRiskDistribution = [
      { name: 'Low Risk (0-0.3)', count: (riskDistribution[0] || { count: 0 }).count },
      { name: 'Medium Risk (0.3-0.6)', count: (riskDistribution[1] || { count: 0 }).count },
      { name: 'High Risk (0.6-0.8)', count: (riskDistribution[2] || { count: 0 }).count },
      { name: 'Critical Risk (0.8-1.0)', count: (riskDistribution[3] || { count: 0 }).count }
    ];
    
    // Get transaction volume by day (last 30 days)
    console.log('Calculating daily volume...');
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    let dailyVolume;
    try {
      dailyVolume = await Transaction.aggregate([
        {
          $match: {
            timestamp: { $gte: thirtyDaysAgo }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$timestamp' },
              month: { $month: '$timestamp' },
              day: { $dayOfMonth: '$timestamp' }
            },
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' }
          }
        },
        {
          $sort: {
            '_id.year': 1,
            '_id.month': 1,
            '_id.day': 1
          }
        }
      ]);
      console.log('Daily volume calculated');
    } catch (err) {
      console.error('Error calculating daily volume:', err);
      throw new Error(`Failed to calculate daily volume: ${err.message}`);
    }
    
    // Format daily volume for chart
    const formattedDailyVolume = dailyVolume.map(item => ({
      date: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}-${item._id.day.toString().padStart(2, '0')}`,
      count: item.count,
      amount: item.totalAmount
    }));
    
    console.log('Sending response...');
    res.json({
      totalTransactions,
      statusStats,
      riskDistribution: formattedRiskDistribution,
      dailyVolume: formattedDailyVolume
    });
  } catch (err) {
    console.error('Get transaction stats error:', err);
    console.error('Error details:', {
      message: err.message,
      stack: err.stack,
      name: err.name
    });
    res.status(500).json({ 
      message: 'Error retrieving transaction stats',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    }); 
  }
}

export const verifyBlockchainIntegrity = async (req,res) => {
  try{
    const {id} = req.params;
    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    if (!transaction.blockchainHash) {
      return res.status(400).json({ message: 'This transaction is not recorded on the blockchain' });
    }
    const verificationResult = await blockchainservice.verifyTransactionIntegrity(id);
    res.json({
      transactionId: id,
      verified: verificationResult.verified,
      blockchainData: verificationResult.blockchainData,
      mongoData: verificationResult.mongoData,
      message: verificationResult.verified ? 
        'Transaction integrity verified on blockchain' : 
        'Transaction integrity check failed'
    });

  }catch(err){
    console.error('Verify blockchain integrity error:', err);
    res.status(500).json({ message: 'Error verifying transaction integrity' });
  }
}
