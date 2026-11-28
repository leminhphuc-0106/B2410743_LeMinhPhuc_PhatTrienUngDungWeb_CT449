const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyStaff = require("../middlewares/verifyStaff");
const categoryController = require("../controllers/category.controller");

const router = express.Router();

router.get("/search/:name", categoryController.findByName);

router.get("/", categoryController.findAll);
router.post("/", verifyToken, verifyStaff, categoryController.create);

router.get("/:id", categoryController.findById);
router.put("/:id", verifyToken, verifyStaff, categoryController.update);
router.delete("/:id",verifyToken, verifyStaff, categoryController.delete);

module.exports = router;
