const mongoose = require('mongoose')

const connectDB = async () => {
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI)
        console.log(`Connect DataBase SucessFull on : ${conn.connection.host}`)

    }catch{
        console.error(`Error : ${error.message}`)
        process.exit(1)
    }
} 
 module.exports = connectDB; 