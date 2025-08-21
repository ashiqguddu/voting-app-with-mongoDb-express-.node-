const mongoose = require('mongoose')
require('dotenv').config()


const mongoDbUrl = process.env.MongoDbURL_local;

mongoose.connect(mongoDbUrl)

const db = mongoose.connection


db.on('connected' ,()=>{
    console.log('connected to mongodb server')
})

db.on('error', (err)=>{
    console.error('mongoDB connection rooor:',err)
})

db.on('disconnected',()=>{
    console.log('mongoDB disconnected')
})

// export a database connection

module.exports = db