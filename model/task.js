const mongoose=require('mongoose')
const schema=new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    status: { type: String, default: "pending" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
},
{ timestamps: true }

)
module.exports=mongoose.model("Task",schema)