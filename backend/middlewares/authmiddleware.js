import jwt from 'jsonwebtoken'
import { User } from '../models/user.js';
export const authenticatecookie=async(req,res,next)=>{
    try{
        const token=req.cookies.token
        if(!token){
            return res.status(401).json({message:"Unauthorized"})
        }
        const decoded=  jwt.verify(token,process.env.JWT_SECRET);
        req.user = { id: decoded.id };
        next();



    }catch(error){
        console.log(error)
        res.status(500).json({message:"Internal server error"})
    }

}
export const authorizeRoles=(roles)=>{
   return async(req,res,next)=>{
        try{
            const user=await User.findById(req.user.id);
            if(!user){
                return res.status(404).json({message:"User not found"})
            }
            if(!roles.includes(user.role)){
                return res.status(403).json({message:"Forbidden"})
            }
            req.user = {
                id: user._id,
                role: user.role,
                email: user.email,
                fullName: user.fullName
              };
        
              next();

        }catch(error){
            console.log(error)
            res.status(500).json({message:"Internal server error"})
        }

}
}