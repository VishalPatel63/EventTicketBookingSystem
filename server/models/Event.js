const mongoose = require("mongoose");
const { validate } = require("./User");

const eventSchema = new mongoose.Schema(
    {
        eventCode:{
            type:String,
            required:true,
            unique:true,
            uppercase:true,
            trim:true,
            index:true,
        },
        name:{
            type:String,
            required:true,
            trim:true,
       
        },
        venue:{
            type:String,
            required:true,
            trim:true,
        },
        category:{
            type:String,
            required:true,
            trim:true,
            lowercase:true,
        },
        imageUrl:{
            type:String,
            trim:true,
        },
        dateTime:{
            type:Date,
            required:true,
            index:true,
        },
        ticketPrice:{
            type:Number,
            required:true,
            min:0,
        },
        seatsAvailable:{
            type:Number,
            required:true,
            min:0,
            validate:Number.isInteger,
        }
    },
    {timestamps:true}
);

eventSchema.index({dateTime:1, category:1});
module.exports = mongoose.model("Event", eventSchema);