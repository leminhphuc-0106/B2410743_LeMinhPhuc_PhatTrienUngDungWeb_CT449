const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyAdmin = require("../middlewares/verifyAdmin");
const verifyEmployee = require("../middlewares/verifyEmployee");
const fineController = require("../controllers/fine.controller");

const router = express.Router();

router.get("/my", verifyToken, fineController.findMyFines);
router.get("/summary", verifyToken, verifyEmployee, fineController.getSummary);
router.get("/reader/:MaDocGia", fineController.findByReader);

router.get("/", fineController.findAll);
router.post("/", verifyToken, verifyEmployee, fineController.create);

router.get("/:id", fineController.findOne);
router.put("/:id/payment", verifyToken, verifyEmployee, fineController.recordPayment);
router.put("/:id", verifyToken, verifyEmployee, fineController.update);
router.delete("/:id", verifyToken, verifyAdmin, fineController.delete);

module.exports = router;
