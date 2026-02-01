const { LoginSchema } = require("../validation");
const User = require("../models/user");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Login = async (req, res) => {
    try {
        const { error, value } = LoginSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { email, password } = value;

        const user = await User.findOne({email});
        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

        const payload = { id: user.id, email: user.email, role: user.role }

        const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        });

        return res.status(200).json({
            message: "Login successfull",
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        })

    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Internal server Error" });
    }
}

module.exports = Login;