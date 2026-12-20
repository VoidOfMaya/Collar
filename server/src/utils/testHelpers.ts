import cookieSignature from 'cookie-signature';
import cookieParser from "cookie-parser";
import 'dotenv/config';
import {test, expect, describe} from '@jest/globals';
import request from "supertest";
import { app } from "../app.js";
import { prisma } from '../lib/prisma.js';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';
import "dotenv/config"
const generateSignedCookieHeader= (name: string,value: string )=>{
    if(!process.env.API_KEY) throw new Error('No api key provided')
    const signedValue = cookieSignature.sign(value, process.env.API_KEY)
    return `${name}=s%3A${encodeURIComponent(signedValue)}`
}
const decodeSignedCookie = (cookie: string) =>{
    if(!process.env.API_KEY) throw new Error('No api key provided')
    //isolating cookie variables
    const rawCookie = cookie.split(";")[0].split("=")[1];
    //decoding raw cookie variables
    const decodedCookie = decodeURIComponent(rawCookie);
    //parse clean data
    const cleanCookie = cookieParser.signedCookie(decodedCookie, process.env.API_KEY);
    //validates cookie existance
    if(cleanCookie === false)throw new Error(`Cookie decoding failed!`)
    return cleanCookie              
}

//takes resource name and accerss token
const checkAuthProtection = async(resource:string, getToken: ()=> Promise<string> )=>{
   //- midware is endpoint protected
    describe(`${resource} endpoint is protected`,()=>{
        test(`request ${resource} without valid jwt`, async()=>{
            const res = await request(app).get(`/${resource}`);
            const result = await res

            expect(result.status).toBe(401);
        })
        test(`request ${resource} with invalid jwt`,async()=>{
            const res = await request(app).get(`/${resource}`)
            .set('Authorization', `Bearer fake-access-token-lol`);
            const result = await res

            expect(result.status).toBe(401);         
        })
        test(`request ${resource} with valid jwt`,async()=>{
            const accessToken = getToken();
            const res = await request(app).get(`/${resource}`)
            .set('Authorization', `Bearer ${accessToken}`);
            const result = await res;
            ///console.log(result)
            expect(result.status).toBe(200); 
        })
    })
}

const createFakeUser= async(fName: string, lName: string, email: string, pass: string)=>{
    if(!fName || !lName || !email || !pass) throw new Error('Could not create fake user')
    const user= await prisma.user.create({
        data:{
            firstName: fName,
            lastName: lName,
            email:email,
            password: pass
        },
        select:{
            id: true,
        }
    })
    return user.id
}
const cascadeClearDb = async(id: string)=>{
    await prisma.$transaction([
        prisma.refreshToken.deleteMany({
            where:{ userId: {not: id}}
        }),
        prisma.user.deleteMany({
            where: {id:{not: id}}
        }),
    ]);
}

const testHelper = {
    generateSignedCookieHeader,
    decodeSignedCookie,
    //mockOauth,
    checkAuthProtection,
    //populateFriendships,
    cascadeClearDb,
    createFakeUser,   
}
export {
    testHelper
}