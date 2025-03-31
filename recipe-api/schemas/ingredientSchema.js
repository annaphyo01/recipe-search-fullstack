const Joi = require('joi');

const ingredientSchema = Joi.object({
  name: Joi.string().min(2).required(),
  unit: Joi.string().min(1).required(),
  calories: Joi.number().min(0).optional()
});

module.exports = ingredientSchema;
