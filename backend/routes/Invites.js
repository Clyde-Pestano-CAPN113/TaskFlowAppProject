const express = require('express');
const router = express.Router();
const Invite = require('../models/Invite');
const Project = require('../models/Project');
const User = require('../models/User');
const crypto = require('crypto');
const { verifyToken } = require('../utils/auth');
const { sendMail } = require('../utils/emailService');

// Create invite - send email with token
router.post('/:projectId', verifyToken, async (req, res) => {
  try {
    const { email } = req.body;
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const token = crypto.randomBytes(20).toString('hex');
    const invite = new Invite({ project: project._id, email, token, createdBy: req.userId });
    await invite.save();
    const acceptUrl = `http://localhost:3000/accept-invite?token=${token}`;
    const preview = await sendMail({ to: email, subject: 'You are invited to a project', html: `<p>You were invited to join project <strong>${project.name}</strong>.</p><p>Click to accept: <a href="${acceptUrl}">${acceptUrl}</a></p>`});
    res.json({ ok: true, previewUrl: preview, inviteId: invite._id });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Accept invite (link)
router.get('/accept', async (req, res) => {
  try {
    const { token } = req.query;
    const invite = await Invite.findOne({ token });
    if (!invite) return res.status(404).send('Invite not found or expired');
    const user = await User.findOne({ email: invite.email });
    if (!user) return res.status(400).send('Please register with the invited email first');
    const project = await Project.findById(invite.project);
    if (!project) return res.status(404).send('Project not found');
    if (!project.members.includes(user._id)) project.members.push(user._id);
    await project.save();
    invite.accepted = true;
    await invite.save();
    res.send('Invite accepted — you have been added to the project.');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
