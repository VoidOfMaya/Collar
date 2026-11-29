//passport local strategy
import passport from "passport"; 
import {Strategy as LocalStrategy} from "passport-local"
import { prisma } from "../../lib/prisma.js";
import { User } from "../../generated/prisma/client.js"; //imports the type for user from db schema
import bcrypt from "bcryptjs";
const  setPassport =()=>{
passport.use(
    new LocalStrategy(async(email: string, password: string, done)=>{
        try{
            const user = await prisma.user.findUnique({where: {email}});          
                if(!user){
                    return done(null, false,{message: 'Incorrect username'});
                }
                if(user.password === null) return done(null, false,{message:'incorrect login method'})
                const match= bcrypt.compare(password, user.password);

                if(!match){
                    return done(null, false, {message: 'Incorrect password'});
                }
                return done(null, user);
            }catch(err){
                return done(err);
            }
        })
    )
}
const jwt = passport.authenticate('jwt',{session: false});
const local = passport.authenticate('local',{session: false});

const isAuthenticaterd= {
    jwt,
    local
};

export{
    setPassport,
    isAuthenticaterd
}