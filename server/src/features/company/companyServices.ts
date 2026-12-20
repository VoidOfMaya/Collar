import type{ Company } from "../../generated/prisma/client.js"
import { prisma } from "../../lib/prisma.js"
import type{ NewCompany } from "../../types/companyTypes.js"

const createCompany = async (data: NewCompany): Promise<Company>=>{

    if(!data.name || !data.ownerId) throw new Error('Missing data in company service')
    const company = await prisma.company.create({
        data:{
            name: data.name,
            description: data.info,
            ownerId: data.ownerId
        }
    })
    if(!company) throw new Error('Something went wrong in company service')
    return company
}

const service={
    createCompany,
}
export{
    service
}