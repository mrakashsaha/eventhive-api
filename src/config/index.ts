import dotenv from "dotenv";
import path from "path";

dotenv.config({path: path.join(process.cwd(), ".env")})

const config : {port: Number, dbURL: string, jwtSecret: string, jwtExpIn: "1d"} = {
    port : Number(process.env.PORT),
    dbURL: process.env.DB_URL as string,
    jwtSecret: process.env.JWT_SECRET as string,
    jwtExpIn: process.env.JWT_EXPIRES_IN as "1d",
}

export default config;