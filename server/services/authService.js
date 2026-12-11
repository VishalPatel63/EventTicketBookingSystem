const bcrypt = require("bcryptjs");
const User = require("../models/User");
const HttpError = require("../utils/httpError");

async function registerUser(name,email, password){
    const passwordHash = await bcrypt.hash(password,12);
    const user  = await User.create({
        name:name.trim(), 
        email:email.trim().toLowerCase(),
        passwordHash
    });
    return {
        id:String(user._id),
        name:user.name,
        email:user.email,
        role:user.role
    };
}


async function authenticateUser(email, password){
    const user = await User.findOne({
          email:email.trim().toLowerCase()
    }).select('+passwordHash');
    if(!user || !(await bcrypt.compare(password, user.passwordHash))){
        throw new HttpError(401, 'Invalid email or password');
    }

    return {
        id:String(user._id),
        name:user.name,
        email:user.email,
        role:user.role,
    }
}


module.exports = { registerUser, authenticateUser };