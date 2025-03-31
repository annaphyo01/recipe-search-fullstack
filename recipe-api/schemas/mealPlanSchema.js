const Joi = require('joi');

const mealPlanSchema = Joi.object({
  name: Joi.string().min(3).max(100).trim().required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().greater(Joi.ref('start_date')).required(),
  notes: Joi.string().max(500).allow('')
});

module.exports = mealPlanSchema;
