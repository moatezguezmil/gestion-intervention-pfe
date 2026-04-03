const mongoose = require("mongoose");

const ReclamationSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
  },

  lieu: {
    type: String,
    required: true,
  },

  // 🔥 MULTI IMAGES
  images: {
    type: [String],
    default: []
  },

  status: {
    type: String,
    enum: ["EN_ATTENTE", "ACCEPTEE", "REFUSEE"],
    default: "EN_ATTENTE",
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

}, {
  timestamps: true,
});

module.exports = mongoose.model("Reclamation", ReclamationSchema);