const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");
const verifyAdmin = require("../middlewares/verifyAdmin");
const categoryController = require("../controllers/category.controller");

const router = express.Router();

router.get("/search/:name", categoryController.findByName);

router.get("/", categoryController.findAll);
router.post("/", verifyToken, verifyEmployee, categoryController.create);

router.get("/:id", categoryController.findById);
router.put("/:id", verifyToken, verifyEmployee, categoryController.update);
router.delete("/:id", verifyToken, verifyAdmin, categoryController.delete);

module.exports = router;
