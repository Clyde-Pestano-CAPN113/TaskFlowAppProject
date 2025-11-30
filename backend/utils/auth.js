const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const User = require('../models/User');
dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_with_a_strong_secret';

module.exports = {
  verifyToken: async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });
    const parts = authHeader.split(' ');
    if (parts.length !== 2) return res.status(401).json({ message: 'Token error' });
    const token = parts[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.userId = decoded.id;
      try {
        const user = await User.findById(req.userId).select('role');
        req.userRole = user?.role || 'member';
      } catch(e){
        req.userRole = 'member';
      }
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  }
};
