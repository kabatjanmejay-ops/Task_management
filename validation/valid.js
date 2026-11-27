const joi=require('joi')
exports.userschema=joi.object({
    name:joi.string().min(4).max(50).required(),
    email:joi.string().email().required(),
    password:joi.string().required(),
    role:joi.string().valid("user","admin").default("user").required()
})
exports.taskschema=joi.object({
    title:joi.string().required(),
    description:joi.string().required(),
    status:joi.string().valid("pending","completed").default('pending').required()
})
exports.updateschema=joi.object({
    title:joi.string(),
    description:joi.string(),
    status:joi.string().valid("pending","completed").default('pending')
})
