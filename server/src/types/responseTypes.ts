import { SafeUser } from "./userTypes.js";

interface AuthenticationResult{
    user: SafeUser ,                //contains safe and sanitized user data
    creds:{accessToken: string},    // contains access token
    redirect: string | null         //specifies if client should redirect or not

}
export {AuthenticationResult}