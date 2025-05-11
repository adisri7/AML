import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {User} from "../models/user.js";
export const register=async (req,res)=>{
    try{
    const { fullName, email, password, role } = req.body;
    const existinguser=await User.findOne({email});
    if(existinguser){
        return res.status(400).json({message:"User already exists"});
    }
    const salt=await bcrypt.genSalt(10);
    const hashedPassword=await bcrypt.hash(password,salt);
    
    // Allow role selection during registration (for development only)
    const userRole = role || 'client';
    
    const user = new User({
        fullName,
        email,
        passwordHash: hashedPassword,
        role: userRole,
        kycStatus: 'not_submitted',
        riskCategory: 'medium'
      });

      await user.save();
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
      res.cookie("token", token, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });
      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          kycStatus: user.kycStatus
        }
      });
    }catch(error){
        console.error("Error registering user:", error);
        res.status(500).json({ message: "Server error" });
    }
}

export const login =async(req,res)=>{
    try{
      const { email, password } = req.body;
     const user=await User.findOne({email});
     if(!user){
        return res.status(400).json({message:"Invalid credentials"});
     }
     const ismatch=await bcrypt.compare(password,user.passwordHash);
        if(!ismatch){
            return res.status(400).json({message:"Invalid credentials"});
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
          });
        
          res.json({
            message: 'Login successful',
            user: {
              id: user._id,
              fullName: user.fullName,
              email: user.email,
              role: user.role,
              kycStatus: user.kycStatus
            }
          });

    }catch(error){
        console.error("Error logging in user:", error);
        res.status(500).json({ message: "Server error" });
    }

}

export const getCurrentUser =async (req,res)=>{
    try{
    const user=await User.findById(req.user.id).select("-passwordHash");
    if(!user){
        return res.status(404).json({message:"User not found"});
    }
    res.json({
        user:{
            id:user._id,
            fullName:user.fullName,
            email:user.email,
            role:user.role,
            kycStatus:user.kycStatus
        }
    });
}catch(error){
    console.error("Error fetching current user:", error);
    res.status(500).json({ message: "Server error" });
}
}
export const logout=async (req,res)=>{
    try{
        res.clearCookie("token");
        res.status(200).json({message:"Logout successful"});
    }catch(error){
        console.error("Error logging out user:", error);
        res.status(500).json({ message: "Server error" });
    }
}