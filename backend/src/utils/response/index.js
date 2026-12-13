const successResponse = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    status: 'success',
    data
  });
};

const errorResponse = (res, message, errorCode = 'INTERNAL_ERROR', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    status: 'error',
    message,
    errorCode
  });
};

const paginatedResponse = (res, data, page, limit, totalItems) => {
  return res.status(200).json({
    status: 'success',
    data,
    meta: {
      page,
      limit,
      total_items: totalItems,
      total_pages: Math.ceil(totalItems / limit)
    }
  });
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse
};
