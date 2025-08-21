const express = require('express')
const app = express();
const db = require('./db')
const dotenv = require('dotenv');
dotenv.config();


const bodyParser = require('body-parser');
app.use (bodyParser.json()) 
const PORT = process.env.PORT ||3000


//import router file
const userRouter = require('./routers/userRouter')
const candidateRouter = require('./routers/candidateRouter')
//use the route
app.use("/user",userRouter)
app.use("/candidate",candidateRouter)


app.listen(PORT, () => {
  console.log("server is running on port 3000");
});