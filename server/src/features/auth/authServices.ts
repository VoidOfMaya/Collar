import { RegistrationBody } from "../../types/userTypes.js";
import { prisma } from "../../lib/prisma.js";
import { ApiError } from "../../errorHandler.js";
import bcrypt from "bcryptjs";

const register = async(data: RegistrationBody) =>{
    //creates user
    const emailExists = await prisma.user.findUnique({
        where:{email: data.email}
    })
    if(emailExists) throw new ApiError(409, "Email is already registered.")
    const user = await prisma.user.create({
        data:{
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            birthDate: data.birthDate,
            password: await bcrypt.hash(data.password,10) //hashes pasword!
        },
        select:{
            email: true,
            firstName: true,
        }
    });
    return user; 
    
}

const service = {
    register
}
export{
    service
}