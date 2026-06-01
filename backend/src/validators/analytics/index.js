const { z } = require('zod');

const dashboardQueryValidation = z.object({
  query: z.object({
    timeframe: z.enum(['7d', '30d', '90d', 'all']).default('30d')
  })
});

module.exports = {
  dashboardQueryValidation
};
