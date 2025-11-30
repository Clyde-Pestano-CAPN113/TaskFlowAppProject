module.exports = {
  requireRole: function(requiredRole){
    return (req, res, next) => {
      const userRole = req.userRole || 'member';
      const order = { member: 1, manager: 2, admin: 3 };
      if ((order[userRole] || 1) >= (order[requiredRole] || 1)) return next();
      return res.status(403).json({ message: 'Insufficient role' });
    };
  }
};
