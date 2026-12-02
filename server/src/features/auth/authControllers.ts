import { Controller } from "../../types/controller.js";
import { matchedData, validationResult } from "express-validator";
import { ApiError } from "../../errorHandler.js";
import { service } from "./authServices.js";
import { RegistrationBody } from "../../types/userTypes.js";

const refresh: Controller =async (req, res, next) =>{
    try{
        res.status(200).json({message: 'authentication route "/" accessed'})
    }catch(err){
        next(err)
    }
}
const register: Controller =async (req, res, next) =>{
    try{    
    const errors = validationResult(req);
    if(!errors.isEmpty()) throw new ApiError(400,"validation Error at user registration")
    const data: RegistrationBody= matchedData(req);
    //register user to db
    await service.register(data)
    res.status(201).json({message:'User  registered successfully'})
    }catch(err){
        next(err)
    }
    
}

const logout: Controller =async (req, res, next) =>{
    try{
        res.status(200).json({message: 'authentication route "/" accessed'})
    }catch(err){
        next(err)
    }
}
//Login methods
const localLogin: Controller =async (req, res, next) =>{
    //validation handler
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors : errors.array()})
    const data = matchedData(req);
    //logic
    try{
        const result = await service.login(data);
        //pushes threadID and refreshToken to cookies as an httpOnly 
        const production = process.env.NODE_ENV === 'production'

        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: production,
            signed: true,
            sameSite: production ? "none" : "lax",
            path:'/',
            maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
            //partitioned: true
        });

        res.cookie('threadId', result.threadId, {
            httpOnly: true,
            secure: production,
            signed: true,
            sameSite:production ? "none" : "lax",
            path:'/',
            maxAge: 1000 * 60 * 60 * 24 * 7,
            //partitioned: true
        });
        console.log('debug local authentication');
        res.status(200).json({
            user:{
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                bio: result.user.bio,
                photo: result.user.photo,
                lastOnline: result.user.lastOnline,
                isOnline: result.user.isOnline,
                createdAt: result.user.createdAt,
                isPrivate: result.user.isPrivate
            }, 
            accessToken: result.accessToken
        });
    }catch(err){
        console.error({
            message: err.message,
            method: req.method,
            path: req.originalUrl,
            stack: err.stack,
        });
        res.status(401).json({error: err.message || 'Internal Server Error'})  
    }
}
const googleLogin: Controller =async (req, res, next) =>{
    try{
        res.status(200).json({message: 'authentication route "/" accessed'})
    }catch(err){
        next(err)
    }
}
const appleLogin: Controller =async (req, res, next) =>{
    try{
        res.status(200).json({message: 'authentication route "/" accessed'})
    }catch(err){
        next(err)
    }
}


const authControl = {
    refresh,
    register,
    localLogin,
    logout
}

export{
    authControl
}