const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['active','completed','archived'], default: 'active' },
  startDate: Date,
  endDate: Date,
  color: String
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
