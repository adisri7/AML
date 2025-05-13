import path from "path";
import { fileURLToPath } from 'url';
import { User } from "../models/user.js";
import fs from "fs";
import crypto from 'crypto'
import { KYC } from "../models/kyc.js";
import { blockchainservice } from "../services/blockchainservice.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getkycstatus=async(req,res)=>{
    try{
        const {userId}=req.params;
        const requestingUser =await User.findById(userId).select('-passwordHash');
        if(!requestingUser){
            return res.status(404).json({message:'User not found'})
        }
        if(requestingUser.role==='client' && req.user.id!==userId){
            return res.status(403).json({message:'Forbidden'})
        }
        const user = await User.findById(userId).populate('kycData');
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        // Format response based on KYC status
        const response = {
          status: user.kycStatus,
          userId: user._id,
          fullName: user.fullName,
          email: user.email
        };
        
        // Add KYC details if available
        if (user.kycData) {
          const kyc = user.kycData;
          
          response.dateOfBirth = kyc.dateOfBirth;
          response.nationality = kyc.nationality;
          response.idType = kyc.idType;
          response.idNumber = kyc.idNumber;
          response.address = kyc.residenceAddress;
          
          // Add document URLs
          response.idDocumentUrl = `/api/kyc/document/${user._id}/idDocument`;
          response.addressProofUrl = `/api/kyc/document/${user._id}/addressProof`;
          response.selfieUrl = `/api/kyc/document/${user._id}/selfie`;
          
          // Add verification info if available
          if (kyc.verificationStatus !== 'pending') {
            response.verificationDate = kyc.updatedAt;
            response.verificationNotes = kyc.verificationNotes;
          }
        }
        
        res.json(response);

    }catch(err){
        console.error('Get KYC status error:', err);
        res.status(500).json({ message: 'Error retrieving KYC status' });
    }
}
export const submitKyc =async(req,res)=>{
    try{
        const{fullName,dateOfBirth,nationality,idType,idNumber,address,city,country,postalCode}=req.body;
        if(!req.user.id){
            return res.status(403).json({message:'Forbidden'})
        }
        const userId=req.user.id;
        if (!req.files || !req.files.idDocument || !req.files.addressProof || !req.files.selfie) {
            return res.status(400).json({ message: 'All required documents must be provided' });
          }
          const user=await User.findById(req.user.id)
          if(!user){
            return res.status(404).json({message:'User not found'})
          }

          // Create upload directory
          const uploadDir = path.join(__dirname, '../uploads/kyc', userId);
          fs.mkdirSync(uploadDir, { recursive: true });

          // Save uploaded files
          const idDocumentPath = path.join(uploadDir, 'id_document' + path.extname(req.files.idDocument[0].originalname));
          const addressProofPath = path.join(uploadDir, 'address_proof' + path.extname(req.files.addressProof[0].originalname));
          const selfiePath = path.join(uploadDir, 'selfie' + path.extname(req.files.selfie[0].originalname));

          // Write files using the buffer from multer memory storage
          fs.writeFileSync(idDocumentPath, req.files.idDocument[0].buffer);
          fs.writeFileSync(addressProofPath, req.files.addressProof[0].buffer);
          fs.writeFileSync(selfiePath, req.files.selfie[0].buffer);

          // Create hashes from the buffers
          const idDocumentHash = crypto.createHash('sha256').update(req.files.idDocument[0].buffer).digest('hex');
          const addressProofHash = crypto.createHash('sha256').update(req.files.addressProof[0].buffer).digest('hex');
          
          // Prepare KYC data
          const kycData = {
            userId,
           idType,
           idNumber,
           idDocumentHash,
           addressProofHash,
           dateOfBirth: new Date(dateOfBirth),
           nationality,
           residenceAddress: `${address}, ${city}, ${postalCode}, ${country}`,
           verificationStatus: 'pending'
         };
         let kyc;
         if(user.kycData){
           kyc=await KYC.findByIdAndUpdate(user.kycData,kycData,{new:true});

         }else{
            
             // Create new KYC
             kyc = new KYC(kycData);
             await kyc.save();
             
             // Update user with KYC reference
             user.kycData = kyc._id;
           
         }
          // Update user KYC status and name
       user.kycStatus = 'pending';
       user.fullName = fullName; // Update user's full name from KYC
       await user.save();
       try{
           const combinedHash=crypto.createHash('sha256').update(idDocumentHash + addressProofHash).digest('hex');
           const blockchainTxHash =await blockchainservice.registerKYC(userId,combinedHash);
           kyc.blockchainVerification=blockchainTxHash;
           await kyc.save();
       }catch(blockchainError){
           console.error('Blockchain verification error:', blockchainError);
           return res.status(500).json({ message: 'Error verifying KYC on blockchain' });
       }
       res.status(201).json({
           message: 'KYC information submitted successfully',
           status: 'pending',
           kycId: kyc._id
         });
    }catch(err){
        console.error('Submit KYC error:', err);
        res.status(500).json({ message: 'Error submitting KYC' });
    }

}
export const getPendingVerifications =async(req,res)=>{
  try{
    const pendingKycs =await KYC.find({verificationStatus:'pending'}).populate('userId','fullName email');
    const formattedVerifications = pendingKycs.map(kyc => ({
      _id: kyc._id,
      userId: kyc.userId._id,
      userFullName: kyc.userId.fullName,
      userEmail: kyc.userId.email,
      idType: kyc.idType,
      idNumber: kyc.idNumber,
      dateOfBirth: kyc.dateOfBirth,
      nationality: kyc.nationality,
      address: kyc.residenceAddress,
      createdAt: kyc.createdAt,
      idDocumentUrl: `/api/kyc/document/${kyc.userId._id}/idDocument`,
      addressProofUrl: `/api/kyc/document/${kyc.userId._id}/addressProof`,
      selfieUrl: `/api/kyc/document/${kyc.userId._id}/selfie`,
    }));
    
    res.json(formattedVerifications);

  }catch(err){
    console.error('Get pending verifications error:', err);
    res.status(500).json({ message: 'Error retrieving pending verifications' });  
  }

}
export const verifyKyc =async(req,res)=>{
  try{
    const {id}=req.params;
    const {status,notes}=req.body;
    if (status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ message: 'Invalid status. Must be "approved" or "rejected"' });
    }
    
    // If rejecting, notes are required
    if (status === 'rejected' && !notes) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }
    
    // Get KYC record
    const kyc = await KYC.findById(id);
    if (!kyc) {
      return res.status(404).json({ message: 'KYC record not found' });
    }
    
    // Update KYC record
    kyc.verificationStatus = status === 'approved' ? 'approved' : 'rejected';
    kyc.verificationNotes = notes || '';
    kyc.verifiedBy = req.user.id;
    await kyc.save();
    
    // Update user KYC status
    const user = await User.findById(kyc.userId);
    user.kycStatus = status === 'approved' ? 'approved' : 'rejected';
    await user.save();
    
    // Update blockchain verification if approved
    if (status === 'approved') {
      try {
        await blockchainservice.verifyKYC(kyc.userId.toString());
      } catch (blockchainError) {
        console.error('Blockchain KYC verification error:', blockchainError);
        // Continue without blockchain verification - will be retried later
      }
    }
    
    res.json({
      message: `KYC ${status === 'approved' ? 'approved' : 'rejected'} successfully`,
      kycId: kyc._id,
      userId: kyc.userId,
      status: kyc.verificationStatus
    });


  }catch(err){
    console.error('Verify KYC error:', err);
    res.status(500).json({ message: 'Error verifying KYC' });
  }
}
export const getDocument=async(req,res)=>{
    try{
      const {id,type}=req.params;
      if (!['idDocument', 'addressProof', 'selfie'].includes(type)) {
        return res.status(400).json({ message: 'Invalid document type' });
      }
      const user=await User.findById(id);
      if(!user){
        return res.status(404).json({message:'User not found'})
      }
      const requestingUser=await User.findById(req.user.id).select('-passwordHash');
      if (requestingUser.role === 'client' && req.user.id !== id) {
        return res.status(403).json({ message: 'Unauthorized to view this document' });
      }
      let filePath;
      const uploadDir=path.join(__dirname, '../uploads/kyc', id);
      switch(type){
        case 'idDocument':
          idFiles =fs.readdirSync(uploadDir).find(file=>file.startsWith('id_document'));
          if (!idFiles) {
            return res.status(404).json({ message: 'ID document not found' });
          }
          filePath=path.join(uploadDir, idFiles[0]);
          break;
        case 'addressProof':
          const addressFiles = fs.readdirSync(uploadDir).filter(file => file.startsWith('address_proof'));
          if (addressFiles.length === 0) {
            return res.status(404).json({ message: 'Address proof not found' });
          }
          filePath = path.join(uploadDir, addressFiles[0]);
          break;
          
          case 'selfie':
            const selfieFiles = fs.readdirSync(uploadDir).filter(file => file.startsWith('selfie'));
            if (selfieFiles.length === 0) {
              return res.status(404).json({ message: 'Selfie image not found' });
            }
            filePath = path.join(uploadDir, selfieFiles[0]);
            break;
    

      }
      res.sendFile(filePath);

    }catch(err){
        console.error('Get document error:', err);
        res.status(500).json({ message: 'Error retrieving document' });
    }
}
export const getBlockchainVerificationStatus =async(req,res)=>{
  try {
    const { userId } = req.params;
    
    // Get user with KYC data
    const user = await User.findById(userId).populate('kycData');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (!user.kycData) {
      return res.status(400).json({ message: 'User has not submitted KYC information' });
    }
    
    // Check blockchain verification
    const isVerified = await blockchainservice.isKYCVerified(userId);
    
    res.json({
      userId,
      isVerified,
      blockchainTxHash: user.kycData.blockchainVerification || null
    });
  } catch (error) {
    console.error('Get blockchain verification status error:', error);
    res.status(500).json({ message: 'Error checking blockchain verification status' });
  }
}
export const getAllVerifications = async (req, res) => {
  try {
    const allKycs = await KYC.find().populate('userId', 'fullName email');
    const formattedVerifications = allKycs.map(kyc => ({
      _id: kyc._id,
      userId: kyc.userId._id,
      userFullName: kyc.userId.fullName,
      userEmail: kyc.userId.email,
      idType: kyc.idType,
      idNumber: kyc.idNumber,
      dateOfBirth: kyc.dateOfBirth,
      nationality: kyc.nationality,
      address: kyc.residenceAddress,
      createdAt: kyc.createdAt,
      verificationStatus: kyc.verificationStatus,
      verificationNotes: kyc.verificationNotes,
      idDocumentUrl: `/api/kyc/document/${kyc.userId._id}/idDocument`,
      addressProofUrl: `/api/kyc/document/${kyc.userId._id}/addressProof`,
      selfieUrl: `/api/kyc/document/${kyc.userId._id}/selfie`,
    }));
    
    res.json(formattedVerifications);
  } catch (err) {
    console.error('Get all verifications error:', err);
    res.status(500).json({ message: 'Error retrieving verifications' });
  }
};