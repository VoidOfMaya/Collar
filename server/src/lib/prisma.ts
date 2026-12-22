import "dotenv/config"
import {PrismaPg} from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.NODE_ENV === 'test'
    ?   process.env.COLLAR_TEST_DB
    :   process.env.DATABASE_URL

//const connectionString = process.env.COLLAR_TEST_DB;
const adapter = new PrismaPg({connectionString});
const prisma = new PrismaClient({adapter});

export{
    prisma
}