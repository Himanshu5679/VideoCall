import express, { urlencoded } from "express";
import {createServer} from "node:http";

import {Server} from "socket.io"; 

import mongoose from "mongoose";
import { connectToSocket } from "./controllers/socketManager.js";


import cors from "cors";
import userRoutes from "./routes/users.routes.js"



const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port",(process.env.PORT || 8000))
app.use(cors());
app.use(express.json({limit : "40kb"}));
app.use(express.urlencoded({extended : true, limit : "40kb"}));

app.get("/home",(req,res)=>{
    return res.json({"hello": "world"});
});

app.use("/api/v1/users",userRoutes)

const start = async ()=>{
    app.set("mongo_user")
    const connectionDb = await mongoose.connect("mongodb+srv://himanshusingh7084365955:himanshu1234@cluster0.kvsewvl.mongodb.net/")
    console.log(`mongo connection DB host : ${connectionDb.connection.host}`)
    server.listen(app.get("port"),()=>{
        console.log("listening  on port 8000");
     });
}

start();

//npm run dev --to start the backend server