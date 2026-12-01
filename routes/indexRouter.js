const express = require("express");
const passport = require("passport");

const router = express.Router();

const authController = require("../controllers/authController");
const messageController = require("../controllers/messageController");
const indexController = require("../controllers/indexController");

const {
  isAuthenticated,
  isAdmin,
} = require("../middleware/auth");

router.get("/", indexController.homeGet);

// Signup
router.get("/signup", authController.signupGet);
router.post(
  "/signup",
  authController.signupValidation,
  authController.signupPost
);

// Login
router.get("/login", authController.loginGet);
router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login?error=1",
  })
);

// Logout
router.post("/logout", (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    res.redirect("/");
  });
});

// Join club
router.get(
  "/join-club",
  isAuthenticated,
  authController.joinClubGet
);

router.post(
  "/join-club",
  isAuthenticated,
  authController.joinClubPost
);

// Messages
router.get("/new-message", isAuthenticated, (req, res) => {
  res.render("new-message");
});

router.post(
  "/new-message",
  isAuthenticated,
  messageController.messagePost
);

// Delete message
router.post(
  "/delete/:id",
  isAdmin,
  messageController.deleteMessage
);

module.exports = router;

