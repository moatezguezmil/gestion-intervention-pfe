const express = require("express");

const route = express.Router();

const InterController = require("../controllers/InterventionController");
const isAdmin = require("../middlewares/isAdmin");
const isauth = require("../middlewares/isauth");

/* ================= ROUTES ================= */

route.get("/all", isauth, InterController.allInterventions);

route.post("/add-intervention", isauth, InterController.addIntervention);

route.put("/update/:id", isauth, InterController.updateIntervention);

route.delete("/delete/:id", isauth, isAdmin, InterController.deleteIntervention);

route.get("/id/:id", isauth, InterController.getInterventionById);

/* 🔥🔥 ADD THIS (IMPORTANT) */
route.get("/my", isauth, async (req, res) => {
  try {
    const Intervention = require("../models/intervention");

    const data = await Intervention.find({
      affectedBy: req.user.id,
    }).populate("createdBy");

    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

module.exports = route;