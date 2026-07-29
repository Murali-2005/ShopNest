const express = require("express");
const { protect } = require("../middleware/authMiddleware.js");
const { admin } = require("../middleware/adminMiddleware.js")

const { getAdminStats, getPaymentStatus } = require("../controllers/analyticsController.js");
const router = express.Router();


router.get("/", protect, admin, getAdminStats);
router.get("/status/:orderId", protect, admin, getPaymentStatus);

module.exports = router;