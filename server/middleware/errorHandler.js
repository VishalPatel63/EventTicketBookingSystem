const multer = require('multer');
const {HttpError} = require("../utils/httpError");

exports.errorHandler = (error,req,res,next)=>{
    if(err instanceof multer.MulterError){
        const message = error.code === 'LIMIT_FILE_SIZE'
             ? 'Event image must be 5 MB or smaller'
            : 'Only one event image can be uploaded';
            return res.status(400).json({
                error:message
            });
    }

    if(error instanceof HttpError){
        return res.status(error.statusCode).json({
            error:error.message,
        })
    }
    if(error?.code === 11000){
        const field =  Object.keys(error.keyPattern || {})[0];
        const message = field === 'email'? 'Email already registered': 'Event code already exists';
        return res.status(409).json({
            error:message
        });
    }
    if(error?.name === 'CastError' || error?.name === 'ValidationError'){
        return res.status(400).json({
            error:error.message
        });
    }
    if(error?.type === 'entity.parse.failed' || error?.name === 'ValidationError'){
        return res.status(400).json({
            error:'Request body must contain valid JSON'
        });
    }

    console.error(error);
    return res.status(500).json({
        error:'Internal sever error'
    });
    
}