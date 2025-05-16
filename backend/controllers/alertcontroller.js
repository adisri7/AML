import { Alert } from "../models/alert.js";
import { Transaction } from "../models/transactions.js";
import { User } from "../models/user.js";
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

export const getAlerts = async(req,res)=>{
    try{
        const { 
            page = 1, 
            limit = 10, 
            status, 
            alertType, 
            severity, 
            startDate, 
            endDate,
            sortBy = 'createdAt',
            sortOrder = 'desc'
          } = req.query;
          const filter={};
          if(status){
            filter.status=status;
          }
          if(alertType){
            filter.alertType=alertType;
          }
          if(severity){
            filter.severity=severity;
          }
           
       if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate);
       }
       const sort = {};
       sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
       const alerts = await Alert.find(filter)
       .sort(sort)
       .limit(limit*1)
       .skip((page-1)*limit)
       .populate('transactionId', 'amount currency timestamp')
       .populate('userId', 'fullName email')
       .populate('assignedTo', 'fullName email')
       .exec();
       const totalAlerts = await Alert.countDocuments(filter);
       res.json({
        data: {
          alerts,
          totalPages: Math.ceil(totalAlerts / limit),
          currentPage: Number(page),
          totalAlerts
        }
      });

    }catch(err){
        console.error('Get alerts error:', err);
        res.status(500).json({ message: 'Error retrieving alerts' });
    }
}
export const getAlertById =async (req,res)=>{
    try{
        const alert=await Alert.findById(req.params.id)
        .populate('transactionId')
        .populate('userId', 'fullName email kycStatus riskCategory')
        .populate('assignedTo', 'fullName email');
        if (!alert) {
            return res.status(404).json({ message: 'Alert not found' });
          }
          // Get additional transaction information if available
        let transaction=null;
        if(alert.transactionId){
            const transaction=await Transaction.findById(alert.transactionId._id)
            .populate('senderId', 'fullName email')
            .populate('receiverId', 'fullName email');
        }
        res.json({
            alert,
            transaction
          });
    }catch(error){
        console.error('Get alert by ID error:', error);
        res.status(500).json({ message: 'Error retrieving alert' });
    }
}
export const updateAlertStatus =async (req,res)=>{
    try{
        const {id}=req.params.id;
        const {status,assignedTo,notes}=req.body;
        const validStatuses = ['new', 'under_investigation', 'false_positive', 'confirmed', 'reported'];
        if(!validStatuses.includes(status)){
            return res.status(400).json({ message: 'Invalid status value' });
        }
        const alert=await Alert.findById(id);
        if(!alert){
            return res.status(404).json({ message: 'Alert not found' });
        }
        alert.status=status
        if(notes){
            alert.resolutionNotes = notes;
        }
        if (assignedTo) {
            // Verify assignee exists and is admin/compliance officer
            const assignee = await User.findById(assignedTo);
            if (!assignee) {
              return res.status(400).json({ message: 'Assigned user not found' });
            }
            
            if (assignee.role !== 'admin' && assignee.role !== 'compliance_officer') {
              return res.status(400).json({ message: 'Alert can only be assigned to admin or compliance officer' });
            }
            
            alert.assignedTo = assignedTo;
          }
          await alert.save();
    
          res.json({
            message: 'Alert status updated successfully',
            alert
          });

    }catch(err){
        console.error('Update alert status error:', err);
        res.status(500).json({ message: 'Error updating alert status' });
    }
}
export const reportSAR =async (req,res)=>{
    try{
        const { transactionId, notes, alertId } = req.body;
        if(!notes){
            return res.status(400).json({ message: 'Notes are required' });
        }
        if(!transactionId && !alertId){
            return res.status(400).json({ message: 'Transaction ID or Alert ID is required' });
        
        }
        const sarReportId = `SAR-${Date.now()}-${uuidv4().substring(0, 8)}`;
        const sarDir = path.join(__dirname, '../reports/sar');
        if (!fs.existsSync(sarDir)) {
          fs.mkdirSync(sarDir, { recursive: true });
        }
        let transaction;
        let alert;
        let user;
        if(alertId){
            alert = await Alert.findById(alertId);
            if (!alert) {
                return res.status(404).json({ message: 'Alert not found' });
              }
              alert.status = 'reported';
              alert.sarReportId = sarReportId;
              alert.resolutionNotes = notes;
              await alert.save();
              if(alert.transactionId){
                transaction = await Transaction.findById(alert.transactionId._id)
                .populate('senderId', 'fullName email')
                .populate('receiverId', 'fullName email');
              }
              if(alert.userId) {
                user = await User.findById(alert.userId._id);
              }
        }else{
            transaction = await Transaction.findById(transactionId)
            .populate('senderId', 'fullName email')
            .populate('receiverId', 'fullName email');
          
          if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
          }
          
          // Check if alert already exists for this transaction
          alert = await Alert.findOne({ transactionId });
          if (alert) {
            // Update existing alert
            alert.status = 'reported';
            alert.sarReportId = sarReportId;
            alert.resolutionNotes = notes;
            await alert.save();
          } else {
            // Create new alert
            alert = new Alert({
              transactionId,
              userId: transaction.senderId,
              alertType: 'suspicious_transaction',
              severity: transaction.riskScore > 0.8 ? 'critical' : 'high',
              description: 'Manually reported suspicious transaction',
              status: 'reported',
              sarReportId,
              resolutionNotes: notes,
              assignedTo: req.user.id
            });
            await alert.save();
          }
          transaction.status = 'flagged';
          await transaction.save();
          
          // Get user from transaction
          user = await User.findById(transaction.senderId)
        }
          // Generate SAR report content
    const sarReport = {
        reportId: sarReportId,
        date: new Date(),
        reportedBy: {
          id: req.user.id,
          name: req.user.fullName,
          role: req.user.role
        },
        subject: user ? {
          id: user._id,
          name: user.fullName,
          email: user.email,
          riskCategory: user.riskCategory
        } : null,
        transaction: transaction ? {
          id: transaction._id,
          amount: transaction.amount,
          currency: transaction.currency,
          timestamp: transaction.timestamp,
          sender: {
            id: transaction.senderId._id,
            name: transaction.senderId.fullName,
            email: transaction.senderId.email
          },
          receiver: {
            id: transaction.receiverId._id,
            name: transaction.receiverId.fullName,
            email: transaction.receiverId.email
          },
          riskScore: transaction.riskScore
        } : null,
        alert: alert ? {
          id: alert._id,
          type: alert.alertType,
          severity: alert.severity,
          description: alert.description,
          created: alert.createdAt
        } : null,
        suspiciousActivityDescription: notes
      };
      
      // Save SAR report to file
      const sarFilePath = path.join(sarDir, `${sarReportId}.json`);
      fs.writeFileSync(sarFilePath, JSON.stringify(sarReport, null, 2));
      
      res.status(201).json({
        message: 'SAR report submitted successfully',
        sarReportId,
        alertId: alert._id
      });
        
    res.status(201).json({
        message: 'SAR report submitted successfully',
        sarReportId,
        alertId: alert._id
      });
    }catch(err){
        console.error('Report SAR error:', error);
        res.status(500).json({ message: 'Error submitting SAR report' });
    }
}
export const getAlertStats = async (req, res) => {
  try {
    const total = await Alert.countDocuments({});
    
    // Get status counts
    const statusCounts = await Alert.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusStats = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    // Get severity counts
    const severityCounts = await Alert.aggregate([
      {
        $group: {
          _id: '$severity',
          count: { $sum: 1 }
        }
      }
    ]);

    const severityStats = severityCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    // Get type counts
    const typeCounts = await Alert.aggregate([
      {
        $group: {
          _id: '$alertType',
          count: { $sum: 1 }
        }
      }
    ]);

    const typeStats = typeCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    // Get recent alerts (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentAlerts = await Alert.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Get daily counts for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dailyCounts = await Alert.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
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

    // Format daily counts for chart
    const formattedDailyCounts = dailyCounts.map(item => ({
      date: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}-${item._id.day.toString().padStart(2, '0')}`,
      count: item.count
    }));

    res.json({
      total,
      new: statusStats.new || 0,
      investigating: statusStats.under_investigation || 0,
      reported: statusStats.reported || 0,
      falsePositive: statusStats.false_positive || 0,
      confirmed: statusStats.confirmed || 0,
      statusStats,
      typeStats,
      severityStats,
      recentAlerts,
      dailyCounts: formattedDailyCounts
    });
  } catch (err) {
    console.error('Get alert stats error:', err);
    res.status(500).json({ message: 'Error retrieving alert statistics' });
  }
};
export const getUserAlerts=async (req,res)=>{
  try{
  const {userId}=req.params;
  const{page=1,limit=10}=req.query;
  const alerts=await Alert.findById({userId})
  .sort({ createdAt: -1 })
  .limit(limit * 1)
  .skip((page - 1) * limit)
  .populate('transactionId', 'amount currency timestamp')
  .exec();

  const totalAlerts = await Alert.countDocuments({ userId });
  res.json({
    alerts,
    totalPages: Math.ceil(totalAlerts / limit),
    currentPage: Number(page),
    totalAlerts
  });
}catch(err){
  console.error('Get user alerts error:', err);
  res.status(500).json({ message: 'Error retrieving user alerts' });
}

}