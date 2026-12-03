const express = require("express");
const bookController = require("../controllers/book.controller");

const router = express.Router();

router.get("/featured", bookController.readerFindFeatured);
router.get("/search", bookController.readerFindByTitle);
router.get("/", bookController.readerFindAll);
router.get("/:id", bookController.readerFindOne);

module.exports = router;
