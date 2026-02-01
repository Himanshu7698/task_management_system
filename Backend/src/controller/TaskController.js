const Task = require("../models/task");
const { createTaskSchema, updateTaskSchema } = require("../validation/index")

exports.getAllTask = async (req, res) => {
    try {
        const search = req.query.search || "";
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;
        const skip = (page - 1) * limit;

        // 🔍 Search condition
        const query = {
            userId: req.user.id,
            $or: [
                { title: { $regex: search, $options: "i" } },
            ],
        };

        const task = await Task.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalTask = await Task.countDocuments(query);

        res.status(200).json({
            success: true,
            totalTask,
            currentPage: page,
            totalPages: Math.ceil(totalTask / limit),
            count: task.length,
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

exports.createTask = async (req, res) => {
    try {
        const { error, value } = createTaskSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { title, description, status, priority, dueTime } = value;

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueTime,
            userId: req.user.id
        });

        res.status(201).json({ message: "Task created successfully", task });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getTaskById = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.id,
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json({ data: task });

    } catch (error) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { error, value } = updateTaskSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, value, { new: true, runValidators: true })

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

        if (!task) return res.status(404).json({ message: "Task not found" });

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: err.message });
    }
}

exports.deleteMultipleTasks = async (req, res) => {
    try {
        const { taskIds } = req.body;

        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            return res.status(400).json({
                message: "taskIds must be a non-empty array"
            });
        }

        const result = await Task.deleteMany({
            _id: { $in: taskIds },
            userId: req.user.id
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "No tasks found to delete"
            });
        }

        res.status(200).json({
            success: true,
            message: "Tasks deleted successfully",
            deletedCount: result.deletedCount
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};