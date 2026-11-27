const jwt=require('jsonwebtoken')
const schema=require('../validation/valid')
const user=require('../model/user')
const bcrypt=require('bcryptjs')
require('dotenv').config()
const ratelimit=require('express-rate-limit')
exports.loginrate=ratelimit({
    windowMs:1000*60*60,
    max:5,
    message:{
        success:false,
        message:"too many request try after 1 hour"
    }
})
exports.validate=(schema)=>{
    return (req,res,next)=>{
        
        const  {error,value}=schema.validate(req.body,{abortEarly:false})
        if(!error){
            req.body=value;
            return next()
        }
        console.log(error)
        let msg=error.details.map((val)=>{
            return val.message
        })
        res.status(400).json({success:false,message:msg,data:[]})
    }
}
exports.signup=async(req,res,next)=>{
    try{
        const {name,email,password,role}=req.body
        const pass=await bcrypt.hash(password,12)
        const data=await user.create({name,email,password:pass,role})
        res.status(201).json({success:true,message:"User is signedup",data})
    }catch(err){
        next(err)
    }

}
exports.login=async(req,res,next)=>{
    try{
        const {email,password}=req.body;
        const data=await user.findOne({email})
        if(!data){
            let err=new Error("User doesnot exist")
            err.statuscode=404
            return next(err)
        }
        let bool=await bcrypt.compare(password,data.password)
        if(!bool){
            let err=new Error("password doesnot match")
            err.statuscode=401
            return next(err)
        }
        let token=jwt.sign({userid:data._id,name:data.name,email,role:data.role},process.env.SECRET,{expiresIn:"15m"})
        let refresh=jwt.sign({userid:data._id,name:data.name,email,role:data.role},process.env.secret,{expiresIn:"1d"})
        data.refresh=refresh
        await data.save() 
        res.cookie("refresh",refresh,{
            httpOnly:true
        })
        res.status(200).json({success:true,message:"user logged in ",token})
    }catch(err){
        next(err)
    }
}
exports.logout=async(req,res,next)=>{
    try{
        let data=await user.findOne({email:req.user.email})
        data.refresh=null;
        await data.save()
        res.clearCookie("refresh")
        res.status(200).json({success:true,message:"logged out successfully",data:[]})
    }catch(err){
        next(err)
    }
}
exports.authenticate = (req, res, next) => {
  try {
    const authHeader = req.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      const err = new Error("Authorization token missing");
      err.statuscode = 401;
      return next(err);
    }
    const token = authHeader.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    next();
  } catch (err) {
    err.statuscode = 401;
    next(err);
  }
};

exports.authorization = (...roles) => {
  return (req, res, next) => {
    if (roles.includes(req.user.role)) return next();
    const err = new Error("You are not authorized");
    err.statuscode = 403; 
    return next(err);
  };
};

exports.refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refresh;
    if (!refreshToken) {
      const err = new Error("Refresh token is needed");
      err.statuscode = 401;
      return next(err);
    }
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const data = await user.findById(decoded.userid);

    if (!data || data.refresh !== refreshToken) {
      const err = new Error("Invalid refresh token");
      err.statuscode = 403;
      return next(err);
    }

    const token = jwt.sign(
      { userid: data._id, name: data.name, email: data.email, role: data.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );
    res.status(200).json({ success: true, message: "Token generated", token });
  } catch (err) {
    err.statuscode = 403;
    next(err);
  }
};