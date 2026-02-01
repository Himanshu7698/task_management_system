const mongoose = require("mongoose");

const UserSchema = mongoose.Schema({
    username: { type: String, require: true, trim: true },
    email: { type: String, require: true, unique: true, lowercase: true, trim: true },
    password: { type: String, require: true },
    role: { type: String, default: 'user' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", UserSchema)