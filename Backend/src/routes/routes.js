const express = require("express");
const Login = require("../controller/LoginController");
const Registration = require("../controller/RegistrationController");
const route = express.Router();
const { getAllTask, createTask, updateTask, getTaskById, deleteTask, deleteMultipleTasks } = require('../controller/TaskController');
const UserAuth = require("../middleware/userAuth");

// Auth
route.post('/login', Login);
route.post('/register', Registration);

// Task
route.get('/task', UserAuth, getAllTask);
route.post('/task', UserAuth, createTask);
route.put('/task/:id', UserAuth, updateTask);
route.delete('/task/:id', UserAuth, deleteTask);
route.get('/task/:id', UserAuth, getTaskById);
route.post("/tasks/bulk/delete", UserAuth, deleteMultipleTasks);

module.exports = route;