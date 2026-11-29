import app from "./app";
import config from "./config";
import { pool } from "./db/dbConfig";
import initDB from "./db/initDB";

const main = async () => {

    try {

        // const result = await pool.query(`SELECT NOW()`);

        // console.log("DB is connected sucessfully on Time:", result.rows[0].now);

        initDB();

        app.listen(config.port, ()=>{
            console.log("Server is listending on port:", config.port);
        })


    } catch (error) {
        console.log(error);
    }
}

main();