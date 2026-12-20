import type { Controller } from "../../types/controller.js"

const user: Controller =async (req, res, next) =>{
    try{
        res.status(200).json({message: 'User route accessed!'})
    }catch(err){
        next(err)
    }
}
const userControl ={
    user
}
export{
    userControl 
}