import type{ Controller } from "../../types/controller.js"
import { ApiError } from "../../errorHandler.js"
import { matchedData, validationResult } from "express-validator"
import { service } from "./companyServices.js"

const company: Controller =async (req, res, next) =>{
    try{
        res.status(200).json({message: 'User route accessed!'})
    }catch(err){
        next(err)
    }
}
const createCompany: Controller = async (req, res, next) =>{
    const errors = validationResult(req);
    try {
        //input validation
        if(!errors.isEmpty()) {
            console.log(errors.array())
            throw new Error('Input Failed internal validation')
        }
        const {name, ownerId, info} = matchedData(req);
        //service call
        const company = await service.createCompany({name,info,ownerId})
        if(!company)throw new Error('Create Company Controller Error')
        res.status(201).json(company)
    } catch (err) {
        next(err)
    }
} 
const controller ={
    createCompany
}
export{
    controller 
}