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
const login = async (data) =>{
    const {email, password} = data
    const user = await prisma.user.findUnique({
        where: {email: String(email)},
        select: {
            id: true,
            email: true,
            password: true,
            name: true,
            bio: true,
            photo: true,
            createdAt: true,
            lastOnline: true,
            isPrivate: true
        }
    })
    if(!user) throw new Error("invalid login");
    const match = await bcrypt.compare(password, user.password);
    if(!match) throw new Error("invalid login");
    //update last online date
    await prisma.user.update({
        where:{id: user.id},
        data:{
            lastOnline: new Date()
        }
    })
    //access token:-
    const accessToken = await createAToken(user.id);
    
    // creates a uuid for the A&T token thread
    const sessionId = crypto.randomUUID()
    // refresh token:-
    const refreshToken = await createRToken(user.id,sessionId)

    return{
        threadId: sessionId,
        user:{
            id: user.id,
            email: user.email,
            name: user.name,
            bio: user.bio,
            photo: user.photo,
            createdAt: user.createdAt,
            lastOnline: user.lastOnline,
            isPrivate: user.isPrivate
            
        },
        accessToken,
        refreshToken
    }
}

const service = {
    register,
    login
}
export{
    service
}