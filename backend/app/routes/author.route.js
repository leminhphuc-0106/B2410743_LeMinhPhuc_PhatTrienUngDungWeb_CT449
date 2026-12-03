const express = require("express");

const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");
const verifyAdmin = require("../middlewares/verifyAdmin");

const authorController = require("../controllers/author.controller");

const router = express.Router();

router.get("/search/:name", authorController.findByName);
router.get("/query", authorController.find);

router.get("/", authorController.getAll);
router.post("/", verifyToken, verifyEmployee, authorController.create);

router.get("/:id", authorController.findById);
router.put("/:id", verifyToken, verifyEmployee, authorController.update);
router.delete("/:id", verifyToken, verifyAdmin, authorController.deleteById);

module.exports = router;
