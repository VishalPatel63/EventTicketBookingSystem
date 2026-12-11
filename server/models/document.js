
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        filename: {
            type: String,
            required: true
        },

        originalName: {
            type: String,
            required: true
        },

        fileType: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            required: true
        },

        totalPages: {
            type: Number,
            default: 0
        },

        totalChunks: {
            type: Number,
            default: 0
        },

        ragType: {
            type: String,
            enum: ["financial", "legal", "custom"],
            default: "custom"
        },

        status: {
            type: String,
            enum: ["processing", "completed", "failed"],
            default: "processing"
        },

        errorMessage: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Document", documentSchema);
