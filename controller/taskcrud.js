const task=require('../model/task')
const mongoose=require('mongoose')

exports.posttask=async(req,res,next)=>{
    try{
        const {title,description,status}=req.body;
        console.log(req.user)
        const data=await task.create({title,description,status,userId:req.user.userid})
        console.log(data)
        res.status(201).json({success:true,message:"Task created",data})
    }catch(err){
        next(err)
    }
}
exports.gettask = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user.userid };
    const data = await task.find(filter).populate("userId", "name email"); 
    res.status(200).json({ success: true, message: "Tasks fetched", data });
  } catch (err) {
    next(err);
  }
};

exports.puttask = async (req, res, next) => {
  try {
    const data = await task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userid },
      req.body,
      { new: true, runValidators: true }
    );
    if (!data) {
      const err = new Error("Task not found or unauthorized");
      err.statuscode = 404;
      return next(err);
    }
    res.status(200).json({ success: true, message: "Updated successfully", data });
  } catch (err) {
    next(err);
  }
};

exports.deletetask = async (req, res, next) => {
  try {
    const data = await task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userid,
    });
    if (!data) {
      const err = new Error("Task not found or unauthorized");
      err.statuscode = 404;
      return next(err);
    }
    res.status(200).json({ success: true, message: "Deleted successfully", data });
  } catch (err) {
    next(err);
  }
};