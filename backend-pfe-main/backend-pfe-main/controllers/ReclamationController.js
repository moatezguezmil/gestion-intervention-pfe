const Reclamation = require("../models/Reclamation");
const Notification = require("../models/Notification");
const User = require("../models/User");

/* 🔥 ADD RECLAMATION (CLIENT) */
exports.addReclamation = async (req, res) => {
  try {
    const newRec = new Reclamation({
      description: req.body.description,
      lieu: req.body.lieu,
      image: req.file?.filename,
      createdBy: req.user.id,
    });

    await newRec.save();

    // 🔥 نجيب ADMIN
    const admin = await User.findOne({ role: "ADMIN" });

    // 🔥 نبعث notification لل admin
    await Notification.create({
      user: admin._id,
      title: "Nouvelle réclamation",
      message: `${req.user.name} a envoyé une réclamation`,
      category: "RECLAMATION",
      metadata: {
        description: req.body.description,
        lieu: req.body.lieu,
      },
    });

    res.json({ msg: "Réclamation envoyée avec succès" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Erreur serveur" });
  }
};

/* 🔥 GET ALL (ADMIN) */
exports.getAll = async (req, res) => {
  try {
    const data = await Reclamation.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ msg: "error" });
  }
};