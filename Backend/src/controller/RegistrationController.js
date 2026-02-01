const { RegisterSchema } = require("../validation");
const User = require("../models/user");
const bcrypt = require('bcrypt');

const Registration = async (req, res) => {
    try {
        const { error, value } = RegisterSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { username, email, password } = value;

        const existing = await User.findOne({email});
        if (existing) return res.status(409).json({ message: "Email already registered" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
        })

        return res.status(201).json({
            message: "User registered successfully"
        })

    } catch (error) {
        console.error("Registration error:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }

}

module.exports = Registration;