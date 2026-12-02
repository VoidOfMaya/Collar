import { authRouter } from "./auth/authRouter.js";
import { userRouter } from "./user/userRouter.js";

const pipe={
    authRouter,
    userRouter
}

export{
    pipe
}