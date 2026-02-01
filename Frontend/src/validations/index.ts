import * as Yup from "yup";

export const LoginSchema = Yup.object({
    email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),
    password: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .required("Password is required")
        .trim("Password cannot contain spaces")
});

export const RegisterSchema = Yup.object({
    username: Yup.string().min(3).max(255).required("User name is required").trim("User name cannot contain spaces"),
    email: Yup.string().email("Invalid email format").required("Email is required"),
    password: Yup.string()
        .min(8, 'Password must be at least 8 characters')
        .max(255, 'Password is too long')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
        .matches(/[0-9]/, 'Password must contain at least one number')
        .required('Password is required'),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], 'Passwords must match')
        .required("Confirm password is required")
        .trim("Confirm password cannot contain spaces"),
});


export const CreateTaskSchema = Yup.object({
    title: Yup.string().min(3).max(255).required().trim().label('Title'),
    description: Yup.string().required().trim().label('Description'),
    status: Yup.string()
        .oneOf(["completed", "pending"], "Invalid status")
        .required("Status is required"),
    // priority: Yup.string()
    //     .oneOf(["low", "medium", "high"], "Invalid status")
    //     .required("Priority is required"),
    dueTime: Yup.string()
        .required("Date is required")
        .test(
            "valid-date",
            "Invalid date",
            value => !isNaN(new Date(value!).getTime())
        ),
});

export const UpdateTaskSchema = Yup.object({
    title: Yup.string().min(3).max(255).required().trim().label('Title'),
    description: Yup.string().required().trim().label('Description'),
    status: Yup.string()
        .oneOf(["completed", "pending"], "Invalid status")
        .required("Status is required"),
    priority: Yup.string()
        .oneOf(["low", "medium", "heigh"], "Invalid status")
        .required("Priority is required"),

    dueTime: Yup.date().label("Date")
});
