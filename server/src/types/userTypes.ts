import type { Prisma } from "../generated/prisma/client.js";
//recieves email, password, firstname , lastname , date of birth
type RegistrationBody={
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    birthDate: Date
}
type loginBody={
    email: string,
    password: string
}
type SafeUser = Prisma.UserGetPayload<{
    omit: {
        password: true;
        googleId: true;
        appleId: true;
    };
}>;
export{
    RegistrationBody,
    loginBody,
    SafeUser
}