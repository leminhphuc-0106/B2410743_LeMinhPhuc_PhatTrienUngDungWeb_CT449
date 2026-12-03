const express = require("express");
const verifyToken = require("../middlewares/verifyToken");
const verifyEmployee = require("../middlewares/verifyEmployee");
const verifyAdmin = require("../middlewares/verifyAdmin");
const publisherController = require("../controllers/publisher.controller");

const router = express.Router();

router.get("/search/:name", publisherController.findByName);

router.get("/", publisherController.findAll);
router.post("/", verifyToken, verifyEmployee, publisherController.create);

router.get("/:id", publisherController.findById);
router.put("/:id", verifyToken, verifyEmployee, publisherController.update);
router.delete("/:id", verifyToken, verifyAdmin, publisherController.delete);

module.exports = router;
