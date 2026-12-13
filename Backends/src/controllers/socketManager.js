// import { Server  } from "socket.io" // {Socket} hataya hu
// let connections = {}
//  let messages = {}
//  let timeOnline = {}

// export const connectToSocket = (server)=>{
//     const io = new Server(server,{
//          cors:{
//             origin :"* ",
//             methods:["GET","POST"],
//             allowedHeaders :["*"],
//             credentials:true
//         }
//     });
     


//      io.on("connection" ,(socket) =>{

//     console.log("SOMETHING CONNECTED")

//         socket.on("join-call" ,(path) =>{
//             if(connections[path] === undefined){
//                 connections[path]=[]
//             } 
//             connections[path].push(socket.id )
//             timeOnline[socket.id] = new Date();

//             for(let a=0;a<connections[path].length; a++){
//                  io.to(connections[path][a]).emit("user-joined" , socket.id , connections[path])
//             }
//             if(messages[path] !== undefined){
//                 for(let a=0;a<messages[path].length;++a){
//                     io.to(socket.id).emit("chat-message",messages[path][a]['data'],
//                         messages[path][a]['sender'],messages[path][a]['socket-id-sender'])
                    
//                 }
//             }

//         });

//         socket.on("signal",(toId ,message)=>{
//             io.to(toId).emit("signal",socket.id,message);
//         })

//         socket.on("chat-message",(data ,sender)=>{
//             const [matchingRoom , found] = Object.entries(connections)
//             .reduce(([room , isFound],[roomKey ,roomValue])=>{
//                 if(!isFound && roomValue.includes(socket.id)){
//                     return [roomKey , true];
//                 }
//                 return [room ,isFound];
//             },[' ',false]);

//             if(found === true){
//                 if(messages[matchingRoom] === undefined){
//                     messages[matchingRoom] = []
//                 }
//                 messages[matchingRoom].push({'sender':sender , "data": data , "socket-id-sender": socket.id})
//                 //console.log("message" , matchingRoom ,":",sender , data)

//                 connections[matchingRoom].forEach(elem => {
//                     io.to(elem).emit("chat-message",data,sender,socket.id)
//                 });
//             }
//         })

//         socket.on("disconnect",()=>{
//             var diffTime = Math.abs(timeOnline[socket.id] - new Date())

//             var Key

//             for(const[k,v] of JSON.parse(JSON.stringify(Object.entries(connections)))){
//                for(let a=0;a<v.length;++a){
//                  if(v[a] === socket.id){
//                     Key=k

//                     for(let a=0;a<connections[Key].length;++a){
//                         io.to(connections[Key][a]).emit('user-left',socket.id)
//                     }

//                     var index = connections[Key].indexOf(socket.id)
//                     connections[Key].splice(index,1)

//                     if(connections[Key].length === 0 ){
//                         delete connections[Key]
//                     }
//                  }
//                } 
//             }

//         })
//     })
//     return io;
// }


import { Server } from "socket.io";

let connections = {};   // room -> [socketIds]
let messages = {};      // room -> [chat messages]
let timeOnline = {};
let users = {};         // socketId -> { name, video, audio, hand }
let socketRoom = {};    // socketId -> room

const REACTIONS = ["👍", "👏", "❤️", "😂", "🎉", "😮"];

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",            // pehle "* " (space ke saath) tha, wo galat tha
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
        },
    });

    const broadcastParticipants = (room) => {
        if (!connections[room]) return;
        const list = connections[room].map((id) => ({
            id,
            ...(users[id] || { name: "Guest", video: true, audio: true, hand: false }),
        }));
        connections[room].forEach((id) => io.to(id).emit("participants", list));
    };

    io.on("connection", (socket) => {
        console.log("SOMETHING CONNECTED");

        socket.on("join-call", (path, name) => {
            if (connections[path] === undefined) connections[path] = [];
            connections[path].push(socket.id);
            socketRoom[socket.id] = path;
            timeOnline[socket.id] = new Date();

            users[socket.id] = {
                video: true, audio: true, hand: false,
                ...(users[socket.id] || {}),
                name: (name || "Guest").toString().slice(0, 40),
            };

            connections[path].forEach((id) => {
                io.to(id).emit("user-joined", socket.id, connections[path]);
            });

            if (messages[path] !== undefined) {
                messages[path].forEach((m) => {
                    io.to(socket.id).emit("chat-message", m["data"], m["sender"], m["socket-id-sender"]);
                });
            }

            broadcastParticipants(path);
        });

        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        });

        socket.on("chat-message", (data, sender) => {
            const room = socketRoom[socket.id];
            if (!room || !connections[room]) return;

            if (messages[room] === undefined) messages[room] = [];
            messages[room].push({ sender, data, "socket-id-sender": socket.id });

            connections[room].forEach((id) => io.to(id).emit("chat-message", data, sender, socket.id));
        });

        socket.on("media-state", (video, audio) => {
            users[socket.id] = {
                name: "Guest", hand: false,
                ...(users[socket.id] || {}),
                video: !!video, audio: !!audio,
            };
            broadcastParticipants(socketRoom[socket.id]);
        });

        socket.on("raise-hand", (raised) => {
            users[socket.id] = {
                name: "Guest", video: true, audio: true,
                ...(users[socket.id] || {}),
                hand: !!raised,
            };
            broadcastParticipants(socketRoom[socket.id]);
        });

        socket.on("reaction", (emoji) => {
            const room = socketRoom[socket.id];
            if (!room || !connections[room] || !REACTIONS.includes(emoji)) return;
            const name = users[socket.id]?.name || "Guest";
            connections[room].forEach((id) => io.to(id).emit("reaction", socket.id, name, emoji));
        });

        socket.on("disconnect", () => {
            const room = socketRoom[socket.id];
            if (room && connections[room]) {
                connections[room].forEach((id) => io.to(id).emit("user-left", socket.id));

                const index = connections[room].indexOf(socket.id);
                if (index !== -1) connections[room].splice(index, 1);

                if (connections[room].length === 0) {
                    delete connections[room];
                    delete messages[room];       // khali room ki chat clear
                } else {
                    delete users[socket.id];
                    broadcastParticipants(room);
                }
            }
            delete users[socket.id];
            delete socketRoom[socket.id];
            delete timeOnline[socket.id];
        });
    });

    return io;
};