const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");
const verifyAdmin = require("../middlewares/verifyAdmin");
const bookController = require("../controllers/book.controller");

const router = express.Router();

router.get("/search", verifyToken, verifyEmployee, bookController.findByTitle);
router.get("/details", verifyToken, verifyEmployee, bookController.findWithDetails);

router.get("/", verifyToken, verifyEmployee, bookController.findAll);
router.post("/", verifyToken, verifyEmployee, bookController.create);

router.get("/:id", verifyToken, verifyEmployee, bookController.findOne);
router.put("/:id/stock", verifyToken, verifyEmployee, bookController.updateStock);
router.put("/:id/status", verifyToken, verifyEmployee, bookController.updateStatus);
router.put("/:id", verifyToken, verifyEmployee, bookController.update);
router.delete("/:id", verifyToken, verifyAdmin, bookController.delete);

module.exports = router;
