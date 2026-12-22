import express from 'express';
import type {Application, RequestHandler, ErrorRequestHandler} from 'express';
import { corsOpts } from './cors.js';
import 'dotenv/config';
import cors from 'cors';
import passport from 'passport';
import cookieParser from 'cookie-parser';
import { passportConfig } from './features/auth/authMiddleware.js';
import { pipe } from './features/routpipe.js';
import { midware } from './features/midware.js';
import { ApiError } from './errorHandler.js';


const app: Application = express();

//task: set cors
app.use(cors(corsOpts));

app.use(express.json()); //=> parse request.string into a json object
app.use(express.urlencoded({extended: true}));//=> Enable URL-encoded form data parsing

//passport setup
//task call passport config midlleware 
passportConfig();
app.use(passport.initialize());

//parse cookies
app.use(cookieParser(process.env.API_KEY));

// Business API ENDPOINTS:-
app.use("/auth",pipe.authRouter);
app.use("/user", midware.isAuthenticaterd ,pipe.userRouter);



//Diagnostic API ENDPOINTS:-
app.get("/health", (req, res)=>{
    console.log("Health endpoint active");
    const health :string = "ok"
    res.status(200).json({healthStat : health})
})

//error handler:
//error handlers:
//404
app.use((req, res, next)=>{
  const error = new ApiError(404,'Route not found',null,true);
  error.status = 404;
  next(error);
})
app.use(((err, req, res, next) =>{
    //
    const logErr = !(err instanceof ApiError) || err.log
    if(logErr){
        console.error({
            message: err.message,
            method: req.method,
            path: req.originalUrl,
            stack: err.stack,
        });
    }

    return res.status(err.status || 500).json({
        error:{
            message: err.message || "Internal Server Error",
            details: err.details ?? null
        }
    });
})satisfies ErrorRequestHandler);
export{
    app
}