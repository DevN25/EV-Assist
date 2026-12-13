const validateRequest = (schema) => async (req, res, next) => {
  try {
    // Parse the request using the provided Zod schema
    await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    return next();
  } catch (error) {
    // Zod throws an error object on validation failure
    if (error.name === 'ZodError') {
      const formattedErrors = error.errors.map(err => ({
        path: err.path.join('.'),
        message: err.message
      }));
      return res.status(400).json({
        status: 'error',
        message: formattedErrors.length > 0 ? formattedErrors[0].message : 'Request Validation Failed',
        errors: formattedErrors
      });
    }
    // Forward unknown errors to the global error handler
    return next(error);
  }
};

module.exports = validateRequest;
