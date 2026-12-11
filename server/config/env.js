// require("dotenv").config();
require('dotenv').config();

function required(name){
    const value = process.env[name]?.trim();
    if(!value){
        throw new Error(`Missing required environment variable : ${name}`);
    }

    return value;
}

const env = {
    get port(){
        return Number(process.env.PORT || 4000);
    },
    get mongoUri(){
        return required('MONGODB_URI');
    },
    get jwtSecret(){
        const secret =  required('JWT_SECRET');
        if(secret.length < 32){
            throw new Error('JWT_SECRET nust be at least 32 character long');
        }
        return secret;

    },
    get clientOrigin(){
        return process.env.CLIENT_ORIGIN || 'http://localhost:5173';
    },
}

 function validateEnvironment(){
    void env.mongoUri;
    void env.jwtSecret;
    if(!Number.isInteger(env.port) || env.port < 1 || env.port > 65535){
        throw new Error('PORT must be a valid TCP port');
    }
}
module.exports = { env, validateEnvironment };