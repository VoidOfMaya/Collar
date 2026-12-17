import { Controller } from "../../types/controller.js";
import { prisma } from "../../lib/prisma.js";

const isVerified: Controller =async (req, res, next)=>{
    if(!req.body.user.id) throw new Error('no user provided')
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.body.user.id},
            select:{
                isVerified: true
            }
        })
        if(!user) throw new Error('could not identify user')
        if(!user.isVerified)throw new Error("Authorization Failed, unable to access resource")
        return next()
        
    } catch (err) {
        return next(err)
    }
}
const isEmployee: Controller =async (req, res, next)=>{
    try {
        if(!req.body.userId || !req.body.companyId)throw new Error('Authorization Failur, user or company id not provided')
        const employee = await prisma.employee.findFirst({
            where:{
                AND:[
                    {userId: req.body.userId},
                    {companyId: req.body.companyId}
                ]
            }
        })
        if(!employee)throw new Error('no Employee record found for user at provided company')
        return next()
        
    } catch (err) {
        return next(err)
    }  
}
const isManager: Controller =async (req, res, next)=>{
    try {
        if(!req.body.userId || !req.body.companyId)throw new Error('Authorization Failur, user or company id not provided')
        const employee = await prisma.employee.findFirst({
            where:{
                AND:[
                    {userId: req.body.userId},
                    {companyId: req.body.companyId}
                ]
            },
            select:{
                isManager: true
            }
        })
        if(!employee)throw new Error('no Employee record found for user at provided company')
        if(!employee.isManager)throw new Error('Authorization Failed: unable to grant access')
        return next()
    } catch (err) {
        
    }    
}
const isBuisnessOwner: Controller =async (req, res, next)=>{
    try {
        if(!req.body.userId || !req.body.companyId)throw new Error('Authorization Failur, user or company id not provided')
        const companyOwnerId = await prisma.company.findUnique({
            where:{id: req.body.companyId},
            select:{
                ownerId: true
            }
        })
        if(!companyOwnerId)throw new Error("Could not find mstchiong company")
        if( companyOwnerId !== req.body.userId) throw new Error("Authorization Failed, unable to access resource")
        return next() 
    } catch (err) {
        return next(err)
    }
}
const authUser={
    isVerified,
    isEmployee,
    isManager,
    isBuisnessOwner
}
export{
    authUser
}