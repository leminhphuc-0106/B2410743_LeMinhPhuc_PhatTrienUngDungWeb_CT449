const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");
const verifyAdmin = require("../middlewares/verifyAdmin");
const borrowController = require("../controllers/borrow.controller");

const router = express.Router();

router.get("/overdue", verifyToken, verifyEmployee, borrowController.findOverdue);
router.get("/stats", verifyToken, verifyEmployee, borrowController.getStats);
router.get("/reader/:MaDocGia", borrowController.findByReader);

router.get("/", borrowController.findAll);

// Độc giả gửi yêu cầu mượn / gia hạn
router.post("/request", verifyToken, borrowController.requestBorrow);
router.put("/:id/renew", verifyToken, borrowController.requestRenew);

// Admin và nhân viên chỉ duyệt yêu cầu, không được tự lập phiếu mượn.
// Phiếu mượn do độc giả tạo qua endpoint /request.

router.get("/:id", borrowController.findOne);
router.put("/:id", verifyToken, verifyEmployee, borrowController.update);
router.put("/:id/approve", verifyToken, verifyEmployee, borrowController.approve);
router.put("/:id/reject", verifyToken, verifyEmployee, borrowController.reject);
router.put("/:id/approve-renew", verifyToken, verifyEmployee, borrowController.approveRenew);
router.put("/:id/return", verifyToken, verifyEmployee, borrowController.returnBook);
router.delete("/:id", verifyToken, verifyAdmin, borrowController.delete);

module.exports = router;
