//passport local strategy
import passport from "passport"; 
import {ExtractJwt, Strategy as JwtStrategy} from "passport-jwt"
import { prisma } from "../../lib/prisma.js";
import { Controller } from "../../types/controller.js";
import { ApiError } from "../../errorHandler.js";

const key = process.env.API_KEY;
if(!key){
    throw new Error("APIKEY environment variable is missing");
}
const passportConfig=()=>{
    //create jwt
    const options = {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: key,
    }
    console.log('JWT configuration:', {
        hasSecret: Boolean(options.secretOrKey),
        optionKeys: Object.keys(options)
    });
    //local strategy
    passport.use(new JwtStrategy(options, async( payload, done)=>{
        try{
            const user= await prisma.user.findUnique({
                where: {id: payload.id},
                select:{
                    id: true,
                    firstName:true,
                    lastName: true,
                    email:true,
                    birthDate:true,
                    isVerified:true,
                    bio: true,
                    photo: true,
                    lastOnline:true,
                    isOnline: true,
                    createdAt: true,
                    isPrivate:true
                }
            });
            if(!user) return done(null, false);
            return done(null, user);
        }catch(err){
            console.error(err);
            done(err)
        }
    }))
}

const isAuthenticaterd= passport.authenticate('jwt',{session: false});

const validateRtoken: Controller = async(req, res, next)=>{
    const token = req.signedCookies.refreshToken;
    try{
        const dbToken = await  prisma.refreshToken.findUnique({
            where:{token: token}
        })
        if(!dbToken){ //validate token existance
            throw new Error ('invalid token use detected')
        }
        if(dbToken){
            //validates if out of date
            const now =new Date()
            if(dbToken.expiresAt < now) throw new Error('Token expired')
            //validates revoke status
            if(!dbToken.graceUntill) throw new Error('graceUntill is invalid ')
            if(dbToken.revoked && dbToken.graceUntill.getTime() < now.getTime()){ 
                await wipeTokenByUserId(dbToken.userId)
                throw new Error ('invalid token use detected')
            }
            next()
        }
    }catch(err){
        //handles session expiration
        res.clearCookie('refreshToken');
        res.clearCookie('threadId')
        next(new ApiError(401, 'Could not validate refreshToken'))
    }
}
const wipeTokenByUserId = async(id: number)=>{
    await prisma.refreshToken.deleteMany({
        where:{ userId:id}
    }) 
}
export{
    passportConfig,
    isAuthenticaterd,
    validateRtoken
}