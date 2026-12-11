
const { z } = require("zod");

const UploadResponseSchema = z.object({
    total_files: z.number().int(),

    total_pages: z.number().int(),

    total_chunks: z.number().int(),

    message: z.string()
});

const ErrorResponseSchema = z.object({
    error: z.string()
});

module.exports = {
    UploadResponseSchema,
    ErrorResponseSchema
};
