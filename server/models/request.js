
const { z } = require("zod");

const QueryRequestSchema = z.object({
    question: z.string(),

    session_id: z.string().default("default"),

    rag_type: z.string().default("custom")
});

module.exports = {
    QueryRequestSchema
};
