require("dotenv").config({ override: true });
const express = require("express");
const app = express();
const cors = require("cors");

require("./config/database"); // MongoDB connection

// ✅ TRUST PROXY
app.set("trust proxy", 1);

// ✅ MIDDLEWARES
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// ✅ CORS (مفتوح للتجارب)
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

// ✅ ROUTES
app.use("/uploads", express.static("uploads"));
app.use("/reclamations", require("./routes/ReclamationRouter"));
app.use("/users", require("./routes/UserRouter"));
app.use("/orders", require("./routes/OrderRouter"));
app.use("/services", require("./routes/ServiceRouter"));
app.use("/interventions", require("./routes/InterventionRouter"));
app.use("/admins", require("./routes/AdminRouter"));
app.use("/auth", require("./routes/AuthRouter"));
app.use("/notifications", require("./routes/NotificationRouter"));

// ✅ TEST ROUTES
app.get("/", (req, res) => res.send("hello moatez wajdi"));

app.get("/hello/:name", (req, res) => {
  res.send("hello " + req.params.name);
});

app.get("/getfile/:image", (req, res) => {
  res.sendFile(__dirname + "/uploads/" + req.params.image);
});

// ✅ IMPORTANT 🔥 (هذا هو fix)
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});