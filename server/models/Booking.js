const mongoose = require("mongoose");
const { validate } = require("./User");

const bookingSchema = new mongoose.Schema(
    {
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'User',
            required:true,
            index:true,
        },
        eventId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'Event',
            required:true,
            index:true,
        },
        tickets:{
            type:Number,
            required:true,
            min:1,
            validate:Number.isInteger,
       
        },
        totalPrice:{
            type:Number,
            required:true,
            min:0,
        },
        bookedAt:{
            type:Date,
            required:true,
            default:Date.now,
        },
        status:{
            type:String,
            enum:['confirmed', 'cancelled'],
            required:true,
            default:'confirmed'
        }
    },
    {timestamps:true}
);

bookingSchema.index({userId:1, bookedAt:-1});
module.exports = mongoose.model("Booking", bookingSchema);