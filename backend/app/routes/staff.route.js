const express = require("express");
const staffController = require("../controllers/staff.controller");

const verifyToken = require("../middlewares/verifyToken");
const verifyAdmin = require("../middlewares/verifyAdmin");
const verifyEmployee = require("../middlewares/verifyEmployee");

const router = express.Router();

// Đăng nhập
router.post("/login", staffController.login);

// Tạo tài khoản nhân viên
router.post("/register", verifyToken, verifyAdmin, staffController.register);

// Xem profile
router.get("/profile", verifyToken, verifyEmployee, staffController.getProfile);
router.put(
  "/profile",
  verifyToken,
  verifyEmployee,
  staffController.updateOwnPhone
);

// Lấy danh sách nhân viên
router.get("/", verifyToken, verifyAdmin, staffController.getAll);

// Lấy nhân viên theo ID
router.get("/:id", verifyToken, verifyAdmin, staffController.getById);

// Khóa / mở khóa nhân viên
router.put("/:id/status", verifyToken, verifyAdmin, staffController.setStatus);

module.exports = router;
