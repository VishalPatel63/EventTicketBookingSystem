const express = require("express");
const app = express();
const database = require("./config/database")
const {cloudinaryConnect} = require("./config/cloudinary");
require('dotenv').config
const PORT = process.env.PORT || 4000;
database.connect();
cloudinaryConnect();
app.listen(PORT, ()=>{
    console.log(`App is running on port number ${PORT}`)
})
