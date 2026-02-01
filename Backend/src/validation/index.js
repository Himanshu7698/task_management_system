const Joi = require("joi");

const LoginSchema = Joi.object({
    email: Joi.string().trim().email().max(255).required()
        .messages({
            "string.empty": "Email is required",
            "string.email": "Please enter a valid email address",
            "any.required": "Email is required"
        }),
    password: Joi.string().trim().required("Password"),
});

const RegisterSchema = Joi.object({
    username: Joi.string()
        .trim()
        .max(255)
        .required()
        .messages({
            "string.empty": "UserName is required",
            "any.required": "UserName is required"
        }),

    email: Joi.string()
        .trim()
        .email()
        .max(255)
        .required()
        .messages({
            "string.empty": "Email is required",
            "string.email": "Please enter a valid email address",
            "any.required": "Email is required"
        }),
    password: Joi.string()
        .trim()
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)
        .messages({
            "string.pattern.base":
                "Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.",
        })
        .required()
        .label("Password"),
    confirmPassword: Joi.string()
        .trim()
        .valid(Joi.ref("password"))
        .messages({
            "any.only":
                "The confirmed password does not match the original password.",
        })
        .required()
        .label("Confirm Password"),
});

const createTaskSchema = Joi.object({
    title: Joi.string().min(3).max(255).required().trim(),
    description: Joi.string().required().trim(),
    status: Joi.string().valid("pending", "completed"),
    priority: Joi.string().valid("low", "medium", "high"),
    dueTime: Joi.date().required()
});

const updateTaskSchema = Joi.object({
    title: Joi.string().min(3).max(255).required().trim(),
    description: Joi.string().required().trim(),
    status: Joi.string().valid("pending", "completed"),
    priority: Joi.string().valid("low", "medium", "high"),
    dueTime: Joi.date()
});

module.exports = { LoginSchema, RegisterSchema, createTaskSchema, updateTaskSchema }