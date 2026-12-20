import type { Controller } from "../../types/controller.js";
import { matchedData, validationResult } from "express-validator";
import { ApiError } from "../../errorHandler.js";
import { service } from "./authServices.js";
import type { RegistrationBody, SafeUser } from "../../types/userTypes.js";
//import { use } from "passport";
import type { AuthenticationResult } from "../../types/responseTypes.js";
//user regestration 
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
//user authentication 
const localLogin: Controller =async (req, res, next) =>{
    //validation handler
    const errors = validationResult(req);
    if(!errors.isEmpty()) throw new ApiError(400,"validation Error at user registration")
    const data = matchedData(req);
    //logic
    try{
        const user = await service.login({email: data.email,password: data.password});
        const session = await service.startSession(user.id);
        if(!session) throw new Error('something went wrong with session generation')
        //pushes threadID and refreshToken to cookies as an httpOnly 
        const production = process.env.NODE_ENV === 'production'

        res.cookie('refreshToken', session.refreshToken, {
            httpOnly: true,
            secure: production,
            signed: true,
            sameSite: production ? "none" : "lax",
            path:'/',
            maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
            //partitioned: true
        });

        res.cookie('threadId', session.threadId, {
            httpOnly: true,
            secure: production,
            signed: true,
            sameSite:production ? "none" : "lax",
            path:'/',
            maxAge: 1000 * 60 * 60 * 24 * 7,
            //partitioned: true
        });
        // specify type for auth based endpoints
        const resObject: AuthenticationResult ={
            user:{
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bio: user.bio,
                photo: user.photo,
                createdAt: user.createdAt,
                isPrivate: user.isPrivate,
                isVerified: user.isVerified
            },
            creds:{accessToken: session.accessToken},
            redirect: `${process.env.WEB_CLIENT}/dashboard`
        }
        res.status(200).json(resObject);
    }catch(err){
        next(err)
    }
}
const googleCallBack: Controller =async (req, res, next) =>{
    try{
       if(!req.user) throw new Error('no user object is attached to req body')
        const user : SafeUser= req.user;
        const result = await service.startSession(user.id);

        if(!result) throw new Error("could not generate session");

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
        // specify type for auth based endpoints
        const resObject: AuthenticationResult ={
            user:{
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bio: user.bio,
                photo: user.photo,
                createdAt: user.createdAt,
                isPrivate: user.isPrivate,
                isVerified: user.isVerified
            },
            creds:{accessToken: result.accessToken},
            redirect: `${process.env.WEB_CLIENT}/dashboard`
        }
        res.status(200).json(resObject);
    }catch(err){
        next(err)
    }
}
const refresh: Controller =async (req, res, next) =>{
    try{
        //validating that cookies exist
        const oldToken = req.signedCookies.refreshToken
        const threadId = req.signedCookies.threadId
        if(!oldToken|| !threadId){
            return res.status(401).json({
                message: 'Missing Credentials',
            })
        }
        //validate token in db
        const refreshToken = await service.validateRToken(oldToken)
        // create new refreshToken
        //handeling grace
        let newRToken ;
        if(refreshToken.grace){
            //get last known valid token for thread id
            newRToken = await service.getUpdatedtoken(refreshToken.threadId)
            if(!newRToken) return res.status(500).json({error: {messag: 'no token head was found!'}});
                
        }else{
            newRToken = await service.createRToken(refreshToken.userId,threadId,oldToken)
        }
        //create new accessToken
        const newAToken = await service.createAToken(refreshToken.userId )
        //set user
        const user = await service.getUserById(refreshToken.userId)
        //updates cookies
        // overwrite cookies automatically
        const production = process.env.NODE_ENV === 'production'
        
        res.cookie(
            'refreshToken',newRToken,{
                httpOnly: true,
                secure: production,
                signed: true,
                sameSite: production ? "none" : "lax",
                path:'/',
                maxAge:1000 *60 *60 *24 *7,
                //partitioned: true
            }
        );
        res.cookie(
            'threadId',threadId,{
                httpOnly: true,
                secure: production,
                signed: true,
                sameSite: production ? "none" : "lax",
                path:'/',
                maxAge:1000 *60 *60 *24 *7,
                //partitioned: true
            }
        );
        if(!user) throw new Error("something went wrong with user")
        //returns user and new access token
        // specify type for auth based endpoints
        const resObject: AuthenticationResult ={
            user:{
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bio: user.bio,
                photo: user.photo,
                createdAt: user.createdAt,
                isPrivate: user.isPrivate,
                isVerified: user.isVerified
            },
            creds:{accessToken: newAToken},
            redirect: null
        }
        res.status(201).json(resObject);
    }catch(err){
        next(err)
    }
}
/*
const appleLogin: Controller =async (req, res, next) =>{
    try{
        // specify type for auth based endpoints
        const resObject: AuthenticationResult ={
            user:{
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bio: user.bio,
                photo: user.photo,
                createdAt: user.createdAt,
                isPrivate: user.isPrivate,
                isVerified: user.isVerified
            },
            creds:{accessToken: result.accessToken},
            redirect: `${process.env.WEB_CLIENT}/dashboard`
        }
        res.status(200).json(resObject);
        res.status(200).json({message: 'authentication route "/" accessed'})
    }catch(err){
        next(err)
    }
}
*/
//end Session
const logout: Controller =async (req, res, next) =>{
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
    googleCallBack,
    logout
}

export{
    authControl
}