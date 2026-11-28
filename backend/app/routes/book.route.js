const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyStaff = require("../middlewares/verifyStaff");
const bookController = require("../controllers/book.controller");

const router = express.Router();

router.get("/search", bookController.findByTitle);
router.get("/details", bookController.findWithDetails);

router.get("/", bookController.findAll);
router.post("/", verifyToken, verifyStaff, bookController.create);

router.get("/:id", bookController.findOne);
router.put("/:id", verifyToken, verifyStaff, bookController.update);
router.delete("/:id",verifyToken, verifyStaff, bookController.delete);

module.exports = router;
