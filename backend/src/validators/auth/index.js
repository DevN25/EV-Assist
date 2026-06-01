const { z } = require('zod');

const registerValidation = z.object({
  body: z.object({
    email: z.string().email('Invalid email address format'),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    full_name: z.string().min(2, 'Full name must be at least 2 characters long')
  })
});

const loginValidation = z.object({
  body: z.object({
    email: z.string().email('Invalid email address format'),
    password: z.string().min(1, 'Password is required')
  })
});

module.exports = {
  registerValidation,
  loginValidation
};
