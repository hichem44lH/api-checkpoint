// ================================
// server.js
// Main entry point: sets up Express server, connects to MongoDB,
// and defines all CRUD routes for the User resource.
// ================================

// Load environment variables from config/.env into process.env
require("dotenv").config({ path: "./config/.env" });

const express = require("express");
const mongoose = require("mongoose");

// Import the User model (Mongoose schema defined in models/User.js)
const User = require("./models/User");

// Initialize the Express application
const app = express();

// ================================
// Middleware
// ================================

// Parse incoming JSON request bodies (needed for POST and PUT)
app.use(express.json());

// ================================
// Database Connection
// ================================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ================================
// ROUTES
// ================================

// --------------------------------------------------
// GET /users
// Returns ALL users stored in the database
// --------------------------------------------------
app.get("/users", async (req, res) => {
  try {
    // Mongoose: find() with no filter returns all documents in the collection
    const users = await User.find();

    // Respond with the list of users as JSON
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    // If something goes wrong, send a 500 Internal Server Error
    res.status(500).json({ success: false, message: error.message });
  }
});

// --------------------------------------------------
// POST /users
// Adds a NEW user to the database
// Body should include: { name, email, age }
// --------------------------------------------------
app.post("/users", async (req, res) => {
  try {
    // Create a new User document from the request body
    const newUser = new User(req.body);

    // Mongoose: save() inserts the document into MongoDB
    const savedUser = await newUser.save();

    // Respond with 201 Created and the newly created user
    res.status(201).json({
      success: true,
      data: savedUser,
    });
  } catch (error) {
    // Handle validation errors (e.g. missing required fields, duplicate email)
    res.status(400).json({ success: false, message: error.message });
  }
});

// --------------------------------------------------
// PUT /users/:id
// Updates an EXISTING user identified by their MongoDB _id
// Body should include the fields to update: { name?, email?, age? }
// --------------------------------------------------
app.put("/users/:id", async (req, res) => {
  try {
    // req.params.id contains the :id from the URL
    // Mongoose: findByIdAndUpdate finds the doc, applies changes, returns updated doc
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id, // Target document ID
      req.body,      // Fields to update
      {
        new: true,            // Return the updated document (not the old one)
        runValidators: true,  // Re-run schema validators on the updated fields
      }
    );

    // If no user was found with that ID, return 404
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// --------------------------------------------------
// DELETE /users/:id
// Removes a user from the database by their MongoDB _id
// --------------------------------------------------
app.delete("/users/:id", async (req, res) => {
  try {
    // Mongoose: findByIdAndDelete removes the document and returns it
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    // If no user was found with that ID, return 404
    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================================
// Start the Server
// ================================

// Use the PORT from .env, or fall back to 3000
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
