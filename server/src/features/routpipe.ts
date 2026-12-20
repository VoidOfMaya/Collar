import { authRouter } from "./auth/authRouter.js";
import { companyRouter } from "./company/companyRouter.js";
import { userRouter } from "./user/userRouter.js";

const pipe={
    authRouter,
    userRouter,
    companyRouter
}

export{
    pipe
}