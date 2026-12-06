import { SrvRecord } from "node:dns"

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
export{
    RegistrationBody,
    loginBody
}