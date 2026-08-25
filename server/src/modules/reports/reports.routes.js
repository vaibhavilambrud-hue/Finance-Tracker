const express = require("express");
const { authenticate } = require("../../middleware/auth.middleware");
const { getReportController } = require("./reports.controller");

const router = express.Router();

router.get("/", authenticate, getReportController);

module.exports = router;
