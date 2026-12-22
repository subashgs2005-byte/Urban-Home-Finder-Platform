const router = require("express").Router();
const Property = require("../models/Property");
const auth = require("../middleware/auth");
const multer = require("multer");
const path = require("path");

/* ───────────────── MULTER CONFIG ───────────────── */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

/* ───────────────── ADD PROPERTY ───────────────── */
router.post("/add", auth, upload.single("image"), async (req, res) => {
  try {
    let {
      type,
      purpose,
      price,
      location,
      area,
      dimensions,
      landType,
      zone,
      bedrooms,
      parking,
      allowed
    } = req.body;

    // ✅ FIX: handle duplicate "area" fields from frontend
    if (Array.isArray(area)) {
      area = area.find(v => v && v.trim() !== "");
    }

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const property = new Property({
      userId: req.user.id,
      type,
      purpose,
      price,
      location,
      area,
      dimensions,
      landType,
      zone,
      bedrooms,
      parking,
      allowed,
      image: "/uploads/" + req.file.filename
    });

    await property.save();
    res.json({ message: "Property added successfully", property });
  } catch (err) {
    console.error("ADD PROPERTY ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ───────────────── GET ALL PROPERTIES ───────────────── */
router.get("/", async (req, res) => {
  try {
    const q = {};
    if (req.query.type) q.type = req.query.type;
    if (req.query.purpose) q.purpose = req.query.purpose;

    const data = await Property.find(q).populate(
      "userId",
      "name phone email"
    );

    res.json(data);
  } catch (err) {
    console.error("GET PROPERTY ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ───────────────── GET MY PROPERTIES ───────────────── */
router.get("/my", auth, async (req, res) => {
  try {
    const data = await Property.find({ userId: req.user.id }).populate(
      "userId",
      "name phone email"
    );
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ───────────────── DELETE PROPERTY ───────────────── */
router.delete("/:id", auth, async (req, res) => {
  try {
    const prop = await Property.findById(req.params.id);
    if (!prop) return res.status(404).json({ message: "Not found" });

    if (prop.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await prop.deleteOne();
    res.json({ message: "Property deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
