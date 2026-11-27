const ex=require('express')
const route=ex.Router()
const auth=require('../controller/auth')
const schema=require('../validation/valid')
const task=require('../controller/taskcrud')
route.post('/api/auth/register',auth.validate(schema.userschema),auth.signup)
route.post('/api/auth/login',auth.loginrate,auth.login)
route.post('/api/auth/logout', auth.authenticate, auth.logout);
route.post('/api/auth/refresh', auth.refresh);
route.get('/api/tasks', auth.authenticate, auth.authorization("user", "admin"), task.gettask);
route.post('/api/tasks',auth.authenticate,auth.authorization("user"),auth.validate(schema.taskschema),task.posttask)
route.put('/api/tasks/:id',auth.authenticate,auth.authorization("user"),auth.validate(schema.updateschema),task.puttask)
route.delete('/api/tasks/:id',auth.authenticate,auth.authorization("user"),task.deletetask)
module.exports=route