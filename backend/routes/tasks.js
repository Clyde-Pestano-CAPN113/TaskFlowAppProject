// taskflow-mini/backend/routes/tasks.js
const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { verifyToken } = require('../utils/auth');
const multer = require('multer');
const path = require('path');

// multer setup (uploads/ folder)
const storage = multer.diskStorage({
  destination: function(req, file, cb){ cb(null, 'uploads/'); },
  filename: function(req, file, cb){
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Create task (supports file upload)
router.post('/', verifyToken, upload.array('attachments', 5), async (req, res) => {
  try {
    const data = req.body;
    // ensure project is provided
    if (!data.project) return res.status(400).json({ message: 'project is required' });

    data.createdBy = req.userId;
    if (req.files && req.files.length) data.attachments = req.files.map(f => '/uploads/' + f.filename);

    // default status if missing
    if (!data.status) data.status = 'todo';

    const task = new Task(data);
    await task.save();

    // populate small fields for response
    const populated = await Task.findById(task._id).populate('createdBy', 'username').populate('assignedTo', 'username');

    // emit socket event
    const io = req.app.get('io');
    if (io) io.to('project_' + populated.project).emit('taskCreated', populated);

    res.json(populated);
  } catch (err) {
    console.error('Create task error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tasks for a project (all statuses)
router.get('/project/:projectId', verifyToken, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('createdBy', 'username')
      .populate('assignedTo', 'username')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error('Get tasks error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task (title/description/status/priority/assignedTo)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const updates = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // apply allowed updates
    const allowed = ['title','description','status','priority','dueDate','assignedTo','attachments'];
    allowed.forEach(k => { if (updates[k] !== undefined) task[k] = updates[k]; });

    await task.save();
    const populated = await Task.findById(task._id).populate('createdBy', 'username').populate('assignedTo', 'username');

    const io = req.app.get('io');
    if (io) io.to('project_' + populated.project).emit('taskUpdated', populated);

    res.json(populated);
  } catch (err) {
    console.error('Update task error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete task
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const projectId = task.project;
    await Task.deleteOne({ _id: task._id });

    const io = req.app.get('io');
    if (io) io.to('project_' + projectId).emit('taskDeleted', { _id: req.params.id });

    res.json({ ok: true });
  } catch (err) {
    console.error('Delete task error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment to task
router.post('/:id/comments', verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const comment = { user: req.userId, text, createdAt: new Date() };
    task.comments.push(comment);
    await task.save();

    const populatedTask = await Task.findById(task._id).populate('comments.user', 'username').populate('createdBy', 'username');

    const newComment = populatedTask.comments.slice(-1)[0];
    const io = req.app.get('io');
    if (io) io.to('project_' + task.project).emit('taskCommented', { taskId: task._id, comment: newComment });

    res.json(populatedTask);
  } catch (err) {
    console.error('Add comment error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete comment
router.delete('/:id/comments/:commentId', verifyToken, async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const idx = task.comments.findIndex(c => String(c._id) === String(commentId));
    if (idx === -1) return res.status(404).json({ message: 'Comment not found' });

    task.comments.splice(idx,1);
    await task.save();

    const io = req.app.get('io');
    if (io) io.to('project_' + task.project).emit('taskCommentDeleted', { taskId: id, commentId });

    res.json({ ok: true });
  } catch (err) {
    console.error('Delete comment error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
