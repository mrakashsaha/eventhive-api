import bcrypt from "bcryptjs"

const hashPassword = async(plainPassword: string) => {

    return await bcrypt.hash(plainPassword, 8);

}

const comparePassword = async (plainPassword: string, hashPassword: string) => {
    
    return await bcrypt.compare(plainPassword, hashPassword);
}


export const passwordHelper = {
    hashPassword, 
    comparePassword
}