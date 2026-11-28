const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyStaff = require("../middlewares/verifyStaff");
const borrowController = require("../controllers/borrow.controller");

const router = express.Router();

router.get("/reader/:MaDocGia", borrowController.findByReader);

router.get("/", borrowController.findAll);
router.post("/", verifyToken, verifyStaff, borrowController.create);

router.get("/:id", borrowController.findOne);
router.put("/:id", verifyToken, verifyStaff, borrowController.update);
router.put("/:id/return", verifyToken, verifyStaff, borrowController.returnBook);
router.delete("/:id",verifyToken, verifyStaff, borrowController.delete);

module.exports = router;
