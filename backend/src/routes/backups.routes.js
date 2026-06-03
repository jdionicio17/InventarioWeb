const { Router } = require("express");
const {
  listarBackups,
  registrarBackup
} = require("../controllers/backups.controller");

const router = Router();

router.get("/", listarBackups);
router.post("/", registrarBackup);

module.exports = router;