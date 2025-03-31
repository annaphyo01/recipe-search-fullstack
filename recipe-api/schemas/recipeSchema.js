const Joi = require('joi');

const recipeSchema = Joi.object({
  name: Joi.string().min(3).max(255).required(),
  ingredients: Joi.string().min(3).required(),
  instructions: Joi.string().min(5).required()
});

module.exports = recipeSchema;
