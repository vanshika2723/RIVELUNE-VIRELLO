
const express = require("express");
const router = express.Router();

const {
  customerRegister,
  customerLogin,
} = require("../controllers/customerAuthController");

// Customer registration
router.post("/register", customerRegister);

// Customer login
router.post("/login", customerLogin);

module.exports = router;
