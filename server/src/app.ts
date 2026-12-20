import express from 'express';
import type {Application, Request, Response, NextFunction} from 'express';
import { corsOpts } from './cors.js';
import 'dotenv/config';
import cors from 'cors';
import passport from 'passport';
import cookieParser from 'cookie-parser';
import { passportConfig } from './features/auth/authMiddleware.js';
import { pipe } from './features/routpipe.js';
import { midware } from './features/midware.js';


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
app.get("/health", (req: Request, res: Response)=>{
    console.log("Health endpoint active");
    const health :string = "ok"
    res.status(200).json({healthStat : health})
})

//error handler:
//404
app.use((req: Request, res: Response, next: NextFunction)=>{

  const error: Error = new Error("not found");
  
  res.status(500).json({message: "something went wrong"})
})

//export app for testing
export{
    app
}