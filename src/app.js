import express from "express"
import cors from "cors"


const app=express()

// basic configuration-taking input from user(json format and encoding it) and allowing public(images) folder to be publicly accessable 
app.use(express.json({limit:"16kb"}));
app.use(express.urlencoded({extended:true,limit:"16kb"}));
app.use(express.static("public"));// public name of images folder

//app-> cors;

app.use(cors({
    origin:process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials:true,
    methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders:["Content-Type","Authorization"],
}))

// import the routes

import healthCheckRouter from "./routes/healthcheck.routes.js";

app.use("/api/v1/healthcheck", healthCheckRouter); 


app.get("/",(req,res)=>{
    res.send("welcome to  basecampy");
})

app.get("/instagram",(req,res)=>{
    res.send("this is instagram page");
})

export default app;