import { loginBody, RegistrationBody, SafeUser } from "../../types/userTypes.js";
import { prisma } from "../../lib/prisma.js";
import { ApiError } from "../../errorHandler.js";
import { Profile } from "passport-google-oauth20";
import jwt from "jsonwebtoken";
import crypto from 'crypto';
import bcrypt from "bcryptjs";
import { User } from "../../generated/prisma/client.js";

const key = process.env.APIKEY

const register = async(data: RegistrationBody) =>{
    //creates user
    const emailExists = await prisma.user.findUnique({
        where:{email: data.email}
    })
    if(emailExists) throw new ApiError(409, "Email is already registered.")
    const user = await prisma.user.create({
        data:{
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            birthDate: data.birthDate,
            password: await bcrypt.hash(data.password,10) //hashes pasword!
        },
        select:{
            email: true,
            firstName: true,
        }
    });
    return user; 
    
}
const login = async (data: loginBody) =>{
    const {email, password} = data
    const user = await prisma.user.findUnique({
        where: {email: String(email)},
        select: {
            id: true,
            email: true,
            password: true,
            name: true,
            bio: true,
            photo: true,
            createdAt: true,
            lastOnline: true,
            isPrivate: true
        }
    })
    if(!user || !user.password) throw new Error("invalid login"); 
    const match = await bcrypt.compare(password, user.password);
    if(!match) throw new Error("invalid login");
    //update last online date
    await prisma.user.update({
        where:{id: user.id},
        data:{
            lastOnline: new Date()
        }
    })
    //access token:-
    const accessToken = await createAToken(user.id);
    
    // creates a uuid for the A&T token thread
    const sessionId = crypto.randomUUID()
    // refresh token:-
    const refreshToken = await createRToken(user.id,sessionId)

    return{
        threadId: sessionId,
        user:{
            id: user.id,
            email: user.email,
            name: user.name,
            bio: user.bio,
            photo: user.photo,
            createdAt: user.createdAt,
            lastOnline: user.lastOnline,
            isPrivate: user.isPrivate
            
        },
        accessToken,
        refreshToken
    }
}
//CUSTOM AUTH 
const createAToken = async (userId: number)=>{
    const user = await prisma.user.findUnique({
        where:{id: userId}
    });

    //type narrowing
    if(!user || !user.id) throw new Error("something went wrong, user or userId invalid");
    if(!key || typeof key !== "string") throw new Error("invalid api key")
    const accessToken = jwt.sign(
        {id: user.id, email: user.email},
        key,
        {expiresIn: '15m'}
    )
    return accessToken
}
//updates last login
const lastLoginUpdate = async(userId: number)=>{
    await prisma.user.update({
        where:{ id: Number(userId)},
        data:{
            lastOnline:  new Date()
        }
    })
}
// requires user object
const createRToken = async (userId : number,threadId: string, token: string | null=null)=>{
    //creates a new token
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const oneWeek = 7 * 24 * 60 * 60 * 1000; //one week in milliseconds
    const experationDate = new Date(Date.now() + oneWeek);
    try{
        //revokes old token if exists/ provided
        if(token){
            await revokeRtoken(token)
        }
        //creates new token
        await prisma.refreshToken.create({
            data:{
                token: refreshToken,           
                expiresAt: experationDate,                   
                userId: Number(userId),
                revoked: false,
                threadId: threadId
            }
        })
        return refreshToken        
    }catch(err){
        throw new Error('Could not generate refresh token');
    }
}
//runs on /refresh
const validateRToken = async (tokenString: string)=>{
    const now = new Date()
    let graceStatus = false;
    const grace = new Date(Date.now()+ 15000);
    const rToken = await prisma.refreshToken.findUnique({
        where: { token: tokenString }
    });
    //token not found
    if(!rToken){
        const err = new ApiError();
        err.status= 401
        err.message = "NO_REFRESH_TOKEN";
        throw err
    }
    // token is revoked
    if(rToken.revoked) {
        if(!rToken.graceUntill) throw new ApiError(500, "token does no t have valid grace period")
        //if token grace period is over:-
        if(now >= rToken.graceUntill){
            await prisma.refreshToken.updateMany({
                where: { threadId: rToken.threadId }, 
                data: { 
                    revoked: true, 
                    revokedAt:now,
                    graceUntill: grace,
                }
            });
            
            const err = new ApiError();
            err.status= 401
            err.message = "TOKEN_REUSE_DETRECTED";
            err.details = 'Security Breach: Token reuse detected'
            throw err            
        }else{
            graceStatus = true
        }
    }
    //expiration check
    if (rToken.expiresAt < now) {
        await prisma.refreshToken.update({
            where: {token: rToken.token},
            data:{
                revoked: true,
                    revokedAt:now,
                    

            }
        })
        const err = new ApiError();
        err.status= 401;
        err.message = "OUTDATED_TOKEN";
        err.details= `token expired: ${rToken.expiresAt}`;
        throw err
        
    }
    //returns a valid token object 
    return {userId: rToken.userId, grace: graceStatus, threadId: rToken.threadId}

}
const getUpdatedtoken = async (threadId: string)=>{
    const count = await prisma.refreshToken.count({
        where:{
            AND: [
            {threadId: threadId},
            {revoked: false}
            ]
        }
    })
    if(count > 1) throw new Error(`count exceeds 1 valid token per thread`);
    const tokenHead = await prisma.refreshToken.findFirst({
        where:{
            AND: [
            {threadId: threadId},
            {revoked: false}
            ]
        }
    })
    return tokenHead
}
const getUserById = async (id: number) =>{
    return await prisma.user.findUnique({where:{id: id}});
}
const revokeRtoken = async (token: string)=>{

    const now = new Date()
    const grace = new Date(Date.now()+ 30000);
    await prisma.refreshToken.update({
        where:{token: token},
        data:{
            revoked: true,
            revokedAt: now,
            graceUntill:grace
        }
    })
}
const removeTokenThread = async ( threadId: string ) =>{
    return await prisma.refreshToken.deleteMany({
        where:{threadId: threadId}
    })
}
const verifyGoogleUser = async(profile: Profile): Promise<SafeUser> =>{
    // check if user already exists or create one

    const firstName = profile.name?.givenName;
    const lastName = profile.name?.familyName;
    const email = profile.emails?.[0];
    const rawProfile = (profile._json)
    if (!profile ||!firstName || !lastName || !email?.value || !email.verified)throw new Error('invalid profile object');
    
    let record = await prisma.user.findUnique({
        where: {googleId: rawProfile.sub},
        omit:{
            password: true,
            googleId: true,
            appleId: true
        }
    })
    
    if(!record){
        record = await prisma.user.create({
            data:{
                googleId: profile.id,
                firstName: firstName,
                lastName: lastName,
                email: email.value,
                photo: profile.photos?.[0].value
            },
        omit:{
            password: true,
            googleId: true,
            appleId: true
        }
        })
    }
    return record
}
const startSession = async (id: number)=>{
    try{
        //access token:-
        const accessToken = await createAToken(id);
        // creates a uuid for the A&T token thread
        const sessionId = crypto.randomUUID()
        // refresh token:-
        const refreshToken = await createRToken(id,sessionId)

        return{
            threadId: sessionId,
            accessToken,
            refreshToken
        }    
    }catch(err){
        console.log(err)
    }
}
const service = {
    register,
    login,
    lastLoginUpdate,
    validateRToken,
    getUpdatedtoken,
    getUserById,
    revokeRtoken,
    removeTokenThread,
    createAToken,
    createRToken,
    verifyGoogleUser,
    startSession
}
export{
    service
}