const jwt = require('jsonwebtoken');
const User = require("../models/User");
const env = require("../config/env");

function createToken(user){
    return jwt.sign({
        name:user.name,
        email:user.email,
        role:user.role
    },
    env.jwtSecret,
    {
        subject:user._id,
        expiresIn:'7d',
    });
}

async function authenticate(req,res,next){
    const authorization = req.headers.authorization;
    if(!authorization?.startWith('Bearer')){
        return res.status(401).json({
            error:'Authentication required'
        });
    }
        let userId;
        try{
            const payload = jwt.verify(authorization.slice(7), env.jwtSecret);
            if(typeof payload.sub !== 'string'){
                return res.status(401).json({
                    error:'Invalid or expire token'
                });
            }
            userId = payload.sub;
        }
        catch{
            return res.status(401).json({
                error:'invalid or expired token'
            });
        }

        const user = await User.findById(userId).select('name email role').lean();
        if(!user){
            return res.status(401).json({
                error:'Authentication required'
            });
        }
        req.user = {
            id:String(user._id),
            name:user.name,
            email:user.email,
            role:user.role,
        };
        return next();
    
}

function adminOnly(req,res,next){
    if(req.user?.role !== 'admin'){
        return res.status(403).json({
            error:'Admin access required'
        });
    }

    return next();
}

module.exports = {createToken,authenticate,adminOnly}