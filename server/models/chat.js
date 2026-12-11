
const mongoose = require("mongoose");

// Schema for individual messages
const messageSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true
        },

        answer: {
            type: String,
            default: ""
        },

        sources: [
            {
                documentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Document"
                },

                filename: {
                    type: String
                },

                pageNumber: {
                    type: Number
                },

                content: {
                    type: String
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

// Schema for complete chat session
const chatSchema = new mongoose.Schema(
    {
        sessionId: {
            type: String,
            required: true,
            unique: true
        },

        ragType: {
            type: String,
            enum: ["financial", "legal", "custom"],
            default: "custom"
        },

        messages: [messageSchema]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Chat", chatSchema);
