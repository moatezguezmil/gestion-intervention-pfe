const express = require("express");
const router = express.Router();

const Reclamation = require("../models/Reclamation");
const Notification = require("../models/Notification");
const User = require("../models/User");
const isauth = require("../middlewares/isauth");

const multer = require("multer");

/* 🔥 MULTER CONFIG */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});

const upload = multer({ storage });

/* ================= ADD ================= */
router.post("/add", isauth, upload.array("images", 5), async (req, res) => {
  try {
    const rec = new Reclamation({
      description: req.body.description,
      lieu: req.body.lieu,
      images: req.files?.map(file => file.filename) || [],
      createdBy: req.user.id,
      status: "EN_ATTENTE"
    });

    await rec.save();

    /* 🔥 SEND NOTIF TO ADMIN */
    const admin = await User.findOne({ role: "ADMIN" });

    if (admin) {
      await Notification.create({
        userId: admin._id, // ✅ FIX IMPORTANT
        title: "Nouvelle réclamation",
        message: `${req.user.name || "Client"} a envoyé une réclamation`,
        category: "RECLAMATION",
        isRead: false,
        metadata: {
          description: rec.description,
          lieu: rec.lieu,
          reclamationId: rec._id
        }
      });
    }

    res.json({ msg: "Réclamation envoyée", data: rec });

  } catch (err) {
    console.error("ADD ERROR =", err);
    res.status(500).json({ msg: err.message });
  }
});


/* ================= GET ALL ================= */
router.get("/all", isauth, async (req, res) => {
  try {
    const data = await Reclamation.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(data);

  } catch (err) {
    console.error("GET ERROR =", err);
    res.status(500).json({ msg: err.message });
  }
});


/* ================= ACCEPT ================= */
router.put("/accept/:id", isauth, async (req, res) => {
  try {
    const rec = await Reclamation.findById(req.params.id);

    if (!rec) return res.status(404).json({ msg: "Not found" });

    rec.status = "ACCEPTEE";
    await rec.save();

    /* 🔥 NOTIF CLIENT */
    await Notification.create({
      userId: rec.createdBy, // ✅ FIX IMPORTANT
      title: "Réclamation acceptée",
      message: "Votre réclamation a été acceptée. Intervention en cours 🔧",
      category: "RECLAMATION",
      isRead: false,
      metadata: {
        reclamationId: rec._id,
        status: "ACCEPTEE"
      }
    });

    res.json({ msg: "Accepted" });

  } catch (err) {
    console.error("ACCEPT ERROR =", err);
    res.status(500).json({ msg: err.message });
  }
});


/* ================= REFUSE ================= */
router.put("/refuse/:id", isauth, async (req, res) => {
  try {
    const rec = await Reclamation.findById(req.params.id);

    if (!rec) return res.status(404).json({ msg: "Not found" });

    rec.status = "REFUSEE";
    await rec.save();

    /* 🔥 NOTIF CLIENT */
    await Notification.create({
      userId: rec.createdBy, // ✅ FIX IMPORTANT
      title: "Réclamation refusée",
      message: "Votre réclamation a été refusée ❌",
      category: "RECLAMATION",
      isRead: false,
      metadata: {
        reclamationId: rec._id,
        status: "REFUSEE"
      }
    });

    res.json({ msg: "Refused" });

  } catch (err) {
    console.error("REFUSE ERROR =", err);
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;