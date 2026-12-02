const express = require("express");
const dashboardController = require("../controllers/dashboard.controller");
const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");

const router = express.Router();

router.get("/", verifyToken, verifyEmployee, dashboardController.getOverview);
router.get(
  "/overview",
  verifyToken,
  verifyEmployee,
  dashboardController.getOverview
);

module.exports = router;
