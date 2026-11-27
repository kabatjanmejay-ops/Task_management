const ex=require('express')
const app=ex()
const mongoose=require('mongoose')
require('dotenv').config()
const route=require('./router/router')
app.use(ex.json({limit:'20kb'}))

app.use((req,res,next)=>{
    console.log(req.url,req.method)
    next()
})
app.use(route)
app.use((err,req,res,next)=>{
    res.status(err.statuscode||500).json({success:false,message:err.message,data:[]})
})
mongoose.connect(process.env.DB_URL).then(()=>{
    app.listen(process.env.PORT,()=>{
        console.log("http://localhost:3005")
    }) 
}).catch((err)=>{ 
    console.log(err)
}) 