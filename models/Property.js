const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Common fields
    type: { type: String, required: true },        // land | house
    purpose: { type: String, required: true },     // sale | rent
    price: { type: String, required: true },       // keep string (25,00,000)
    location: { type: String, required: true },
    area: String,

    // Land only
    dimensions: String,
    landType: String,
    zone: String,

    // House only
    bedrooms: String,
    parking: String,
    allowed: String,

    image: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Property", propertySchema);
