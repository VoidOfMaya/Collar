import { Router, Request, Response } from "express";
import { authControl } from "./authControllers.js";
import { validate } from "./inputValidations.js";
import { midware } from "../midware.js";
import passport from "passport";

const authRouter: Router= Router();
/*
-   refresh if session exists
-   register new user
-   local login
-   authenticate local login with code

-   authenticate with passport.js google
-   authenticate with passport.js apple
-   logout
*/
authRouter.post('/refresh',midware.validateRtoken, authControl.refresh) 
authRouter.post('/register',validate.newAccount, authControl.register) 
authRouter.post('/login', authControl.localLogin ) 
authRouter.get('/google', passport.authenticate('google',{scope:["profile", "email"]}))
authRouter.get('/google/callback', 
            passport.authenticate(
                'google',
                {
                    session: false, 
                    failureRedirect: '/login'
                }
            ), 
            authControl.googleCallBack)
//authRouter.post('/apple')
authRouter.post('/logout',authControl.logout )

export{
    authRouter
}