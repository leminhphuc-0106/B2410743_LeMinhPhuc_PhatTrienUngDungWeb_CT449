const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");
const commentController = require("../controllers/comment.controller");

const router = express.Router();

router.get("/book/:MaSach", commentController.findByBook);
router.get("/reader/:MaDocGia", commentController.findByReader);

router.get("/", commentController.findAll);

// Độc giả và nhân viên đều có thể thêm đánh giá
router.post("/", verifyToken, commentController.create);

router.get("/:id", commentController.findOne);
router.put("/:id", verifyToken, commentController.update);
router.delete("/:id", verifyToken, verifyEmployee, commentController.delete);

module.exports = router;
