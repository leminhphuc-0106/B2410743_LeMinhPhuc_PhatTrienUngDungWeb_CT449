const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyStaff = require("../middlewares/verifyStaff");
const publisherController = require("../controllers/publisher.controller");

const router = express.Router();

router.get("/search/:name", publisherController.findByName);

router.get("/", publisherController.findAll);
router.post("/", verifyToken, verifyStaff, publisherController.create);

router.get("/:id", publisherController.findById);
router.put("/:id", verifyToken, verifyStaff, publisherController.update);
router.delete("/:id",verifyToken, verifyStaff, publisherController.delete);

module.exports = router;
