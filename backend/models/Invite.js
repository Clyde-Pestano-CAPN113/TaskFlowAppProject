const mongoose = require('mongoose');

const InviteSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  email: { type: String, required: true },
  token: { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  accepted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, expires: '7d' }
});

module.exports = mongoose.model('Invite', InviteSchema);
