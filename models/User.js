// ================================
// models/User.js
// Defines the Mongoose schema and model for a User document
// ================================

const mongoose = require("mongoose");

// Define the structure (schema) of a User document in MongoDB
const userSchema = new mongoose.Schema(
  {
    // User's full name — required field
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    // User's email address — must be unique
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },

    // User's age — optional, must be a positive number
    age: {
      type: Number,
      min: [0, "Age cannot be negative"],
    },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Export the model so it can be used in server.js
// The first argument "User" becomes the collection name "users" in MongoDB
module.exports = mongoose.model("User", userSchema);
