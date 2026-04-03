import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app=express()

app.use(express.json());

// basic configuration-taking input from user(json format and encoding it) and allowing public(images) folder to be publicly accessable 
app.use(express.json({limit:"16kb"}));
app.use(express.urlencoded({extended:true,limit:"16kb"}));
app.use(express.static("public"));// public name of images folder
app.use(cookieParser());// cookie parser
//app-> cors;

app.use(cors({
    origin:process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials:true,
    methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders:["Content-Type","Authorization"],
}))

// import the routes

import healthCheckRouter from "./routes/healthcheck.routes.js";
import authRouter from './routes/auth.routes.js';

app.use("/api/v1/healthcheck", healthCheckRouter); 
app.use("/api/v1/auth", authRouter); 



app.use((err, req, res, next) => {
    console.error("ERROR:", err);

    res
    .status(err.statusCode || 500)
    .json({
        success: false,
        message: err.message || "Internal Server Error",
        errors: err.errors || []
    });
});


app.get("/",(req,res)=>{
    res.send("welcome to  basecampy");
})

app.get("/instagram",(req,res)=>{
    res.send("this is instagram page");
})

export default app;
