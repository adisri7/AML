import { KYC } from "../models/kyc.js";
import { Transaction } from "../models/transactions.js";
import { User } from "../models/user.js";

export const getUsers =async(req,res)=>{
    try{
        const { 
            page = 1, 
            limit = 10, 
            role, 
            kycStatus, 
            riskCategory,
            isActive,
            sortBy = 'createdAt',
            sortOrder = 'desc'
          } = req.query;
          const filter={};
          if(role){
            filter.role=role;

          }
          if(kycStatus){
            filter.kycStatus=kycStatus;
          }
          if(riskCategory){
            filter.riskCategory=riskCategory;
          }
          if(isActive!==undefined){
            filter.isActive=isActive==='true'

          }
          const sort={}
          sort[sortBy]=sortOrder==='desc'?-1:1;
          const users=await User.find(filter)
          .sort(sort)
          .limit(limit*1)
          .skip((page-1)*limit)
          .exec()

          const totalUsers=await User.countDocuments(filter);
          res.json({
            users,
            totalPages: Math.ceil(totalUsers / limit),
            currentPage: Number(page),
            totalUsers
          });
    }catch(err){
        console.error('Get users error:', err);
        res.status(500).json({ message: 'Error retrieving users' });
    }
}
export const getUserById =async(req,res)=>{
    try{
        const {id}=req.params;
        if(req.user.id!==id && req.user.role!=='admin' && req.user.role!=='compliance_officer'){
            return res.status(403).json({message:'Forbidden'})
        }
        const user=await User.findById(id).select('-passwordHash');
        if(!user){
            return res.status(404).json({message:'User not found'})

        }
        let additionalInfo={};
        if(req.user.role==='admin' && req.user.role!=='compliance_officer'){
           const transactionCount =await Transaction.countDocuments({
            $or:[
                {senderId:user._id},
                {receiverId:user._id}
            ]
           })
             // Get alert counts
           const alertCount = await Alert.countDocuments({ userId: id });
           const kyc=await KYC.findById(user.kycData);

           additionalInfo = {
            transactionCount,
            alertCount,
            kycDetails: kyc,
            kycSubmissionDate: kyc ? kyc.createdAt : null,
            kycVerificationDate: kyc && kyc.verificationStatus !== 'pending' ? kyc.updatedAt : null
          };
          res.json({
            user,
            ...additionalInfo
          });
        }
    }
    catch(err){
        console.error('Get user by ID error:', err);
        res.status(500).json({ message: 'Error retrieving user' });

    }

}
export const updateUser=async(req,res)=>{
    try{
        const {id}=req.params;
        const {fullName,email,role,password}=req.body;
        if(req.user.id!==id && req.user.role!=='admin'){
            return res.status(403).json({message:'Forbidden'})
        }
        const user=await User.findById(id);
        if(!user){
            return res.status(404).json({message:'User not found'})
        }
        if(fullName){
            user.fullName=fullName;
        }
        if(req.user.role==='admin'){
            if(email && email!==user.email){
                const existingUser=await User.findOne({email});
                if(existingUser &&  existingUser._id.toString() !== id){
                    return res.status(400).json({message:'Email already exists'})
                }
                user.email=email;
            }
        }
        if (role && role !== user.role) {
            user.role = role;
          }
          if (password) {
            const salt = await bcrypt.genSalt(10);
            user.passwordHash = await bcrypt.hash(password, salt);
          }
          
          await user.save();
          
          // Return updated user (exclude sensitive fields)
          const updatedUser = await User.findById(id).select('-passwordHash -refreshToken');
          
          res.json({
            message: 'User updated successfully',
            user: updatedUser
          });

    }catch(err){
        console.error('Update user error:', err);
        res.status(500).json({ message: 'Error updating user' });

    }
} 
export const updateRiskCategory =async(req,res)=>{
    try {
        const { id } = req.params;
        const { riskCategory, reason } = req.body;
        
        // Validate risk category
        if (!['low', 'medium', 'high'].includes(riskCategory)) {
          return res.status(400).json({ message: 'Invalid risk category. Must be "low", "medium", or "high"' });
        }
        
        // Get user
        const user = await User.findById(id);
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        // Update risk category
        user.riskCategory = riskCategory;
        await user.save();
        
        // Log the risk category change
        console.log(`User ${id} risk category updated to ${riskCategory} by ${req.user.id}. Reason: ${reason || 'Not provided'}`);
        
        res.json({
          message: 'User risk category updated successfully',
          userId: id,
          riskCategory,
          updatedBy: req.user.id
        });
      } catch (error) {
        console.error('Update risk category error:', error);
        res.status(500).json({ message: 'Error updating user risk category' });
      }
}
export const searchUsers =async(req,res)=>{
    try{
        const {query}=req.query;
        if(!query || query.length<2){
            return res.status(400).json({message:'Query must be at least 2 characters long'})
        }
        const users=await User.find({
            $or:[
                {fullName:{$regex:query,$options:'i'}},
                { email: { $regex: query, $options: 'i' } }
            ]
        }).select('_id fullName email role kycStatus riskCategory isActive')
        .limit(10);
        res.json(users);

    }catch(err){
        console.error('Search users error:', err);
        res.status(500).json({ message: 'Error searching users' });

    }
}
export const updateUserStatus =async(req,res)=>{
  try{
    const {id}=req.params;
    const {isActive,reason }=req.body;
    if(isActive===undefined){
        return res.status(400).json({message:'isActive field is required'})
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prevent disabling own account
    if (req.user.id === id && isActive === false) {
      return res.status(400).json({ message: 'Cannot disable your own account' });
    }
    user.isActive = isActive;
    await user.save();
    
    // Log status change
    const action = isActive ? 'enabled' : 'disabled';
    console.log(`User ${id} ${action} by ${req.user.id}. Reason: ${reason || 'Not provided'}`);
    
    res.json({
      message: `User ${action} successfully`,
      userId: id,
      isActive,
      updatedBy: req.user.id
    });
  }catch(err){
    console.error('Update user status error:', err);
    res.status(500).json({ message: 'Error updating user status' });
  }
}