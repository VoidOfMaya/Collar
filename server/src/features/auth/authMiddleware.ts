//passport local strategy
import passport from "passport"; 
import {ExtractJwt, Strategy as JwtStrategy} from "passport-jwt"
import { prisma } from "../../lib/prisma.js";
import { User } from "../../generated/prisma/client.js"; //imports the type for user from db schema
import bcrypt from "bcryptjs";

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

export{
    passportConfig,
    isAuthenticaterd
}