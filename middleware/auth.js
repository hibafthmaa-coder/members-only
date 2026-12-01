function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }

  res.redirect("/login");
}

function isMember(req, res, next) {
  if (
    req.isAuthenticated() &&
    (req.user.membership_status || req.user.is_admin)
  ) {
    return next();
  }

  res.status(403).send("Members only!");
}

function isAdmin(req, res, next) {
  if (req.isAuthenticated() && req.user.is_admin) {
    return next();
  }

  res.status(403).send("Admins only!");
}

module.exports = {
  isAuthenticated,
  isMember,
  isAdmin,
};

