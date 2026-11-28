const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyStaff = require("../middlewares/verifyStaff");
const verifyAdmin = require("../middlewares/verifyAdmin");
const fineController = require("../controllers/fine.controller");

const router = express.Router();

router.get("/reader/:MaDocGia", fineController.findByReader);

router.get("/", fineController.findAll);
router.post("/", verifyToken, verifyStaff, fineController.create);

router.get("/:id", fineController.findOne);
router.put("/:id", verifyToken, verifyStaff, fineController.update);
router.delete("/:id", verifyToken, verifyAdmin, fineController.delete);

module.exports = router;
