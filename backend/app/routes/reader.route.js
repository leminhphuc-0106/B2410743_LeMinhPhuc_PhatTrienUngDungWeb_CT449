const express = require("express");
const readerController = require("../controllers/reader.controller");
const verifyToken = require("../middlewares/verifyToken");
const verifyAdmin = require("../middlewares/verifyAdmin");
const verifyEmployee = require("../middlewares/verifyEmployee");
const router = express.Router();

// Đăng ký độc giả
router.post("/register", readerController.register);

// Đăng nhập độc giả
router.post("/login", readerController.login);

// Lấy thông tin độc giả đang đăng nhập
router.get("/profile", verifyToken, readerController.getProfile);

// Đổi mật khẩu của chính mình
router.put("/change-password", verifyToken, readerController.changePassword);

// Lấy danh sách độc giả
router.get("/", verifyToken, verifyEmployee, readerController.getAll);

// Lấy độc giả theo ID
router.get("/:id", verifyToken, readerController.getById);

// Cập nhật thông tin độc giả
router.put("/:id", verifyToken, readerController.update);

// Khóa / mở khóa độc giả
router.put("/:id/status", verifyToken, verifyAdmin, readerController.setStatus);

// Xóa độc giả theo ID
router.delete("/:id", verifyToken, verifyAdmin, readerController.deleteById);

module.exports = router;
