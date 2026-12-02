import { Router } from "express";
import { userControl } from "./userControllers.js";
const userRouter: Router= Router();
/*
-   refresh if session exists
-   register new user
-   local login
-   authenticate local login with code

-   authenticate with passport.js google
-   authenticate with passport.js apple
-   logout
*/
userRouter.get('/', userControl.user )

export{
    userRouter
}