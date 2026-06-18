export class ApiResponse {
    static success(res, message, data = {}, statusCode = 200, meta = null) {
        const payload = { success: true, message, data };
        if (meta) payload.meta = meta;
        return res.status(statusCode).json(payload);
    }

    static created(res, message, data = {}) {
        return ApiResponse.success(res, message, data, 201);
    }

    static paginated(res, message, data, page, limit, totalCount) {
        const meta = {
            page,
            limit,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
        };
        return ApiResponse.success(res, message, data, 200, meta);
    }
}