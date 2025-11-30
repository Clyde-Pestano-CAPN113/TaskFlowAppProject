const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { verifyToken } = require('../utils/auth');

// Create project
router.post('/', verifyToken, async (req, res) => {
  try {
    const data = req.body;
    data.createdBy = req.userId;
    const project = new Project(data);
    await project.save();
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get user's projects
router.get('/', verifyToken, async (req, res) => {
  try {
    const projects = await Project.find({ $or: [{ createdBy: req.userId }, { members: req.userId }] }).populate('createdBy', 'username email');
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get project by id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('createdBy', 'username email').populate('members', 'username email');
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
