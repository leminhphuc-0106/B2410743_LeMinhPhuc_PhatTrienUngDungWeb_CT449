const express = require("express");

const verifyToken = require("../middlewares/verifyToken");
// const verifyAdmin = require("../middlewares/verifyAdmin");
const verifyStaff = require("../middlewares/verifyStaff");

const authorController = require("../controllers/author.controller");

const router = express.Router();

router.get("/search/:name", authorController.findByName);
router.get("/query", authorController.find);

router.get("/", authorController.getAll);
router.post("/",verifyToken, verifyStaff, authorController.create);

router.get("/:id", authorController.findById);
router.put("/:id", verifyToken, verifyStaff, authorController.update);
router.delete("/:id",verifyToken, verifyStaff, authorController.deleteById);

module.exports = router;
