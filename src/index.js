import dns from "dns";
dns.setDefaultResultOrder("ipv4first");

import dotenv from "dotenv"
import app from "./app.js"
import connectDB from "./db/index.js"


dotenv.config({
    path: "./.env",
})

const port = process.env.PORT || 3000

// app.listen(port, ()=>{
//    console.log(`server  is running on  http://localhost:${8000}`)
// })


connectDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`server  is running on  http://localhost:${8000}`)
        })
    })
    .catch((err)=>{
        console.error("mongoDb connection error",err);
        process.exit(1);
    })
