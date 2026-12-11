const mongoose = require("mongoose")
// require("dotenv").config();
const { env } = require('./env');
exports.connect = ()=>{
    mongoose.connect(env.mongoUri,{
        // useNewUrlParser: true,
        // useUnifiedTopology:true,
    })
    .then(()=>console.log("DB connnection successful"))
    .catch((error)=>{
      console.log("DB connection failed", error);
      console.error(error);
      process.exit(1);
    })
}