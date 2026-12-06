import { isAuthenticaterd, validateRtoken } from "./auth/authMiddleware.js"

const midware={
    isAuthenticaterd,
    validateRtoken
}
export{
    midware
}