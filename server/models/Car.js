import mongoose from "mongoose";

// Sub-schema for Cloudinary images
const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  public_id: { type: String, required: true },
});

// Main Car schema
const carSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // each car must have an owner
    },
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    mileage: { type: Number, required: true },
    price: { type: Number, required: true },
    status: { type: String, enum: ["available", "reserved",  "sold"], default: "available" },
    reservedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reservationExpiresAt: {
      type: Date,
      default: null,
    },
    description: { type: String, trim: true },

    // Main thumbnail for car listing
    thumbnail: imageSchema,

    // Additional gallery images
    images: [imageSchema],

    // Optional advanced fields for scalability
    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "electric", "hybrid"],
      default: "petrol",
      lowercase: true,
    },
    transmission: {
      type: String,
      enum: ["manual", "automatic"],
      default: "manual",
      lowercase: true,
    },
    doors: { type: Number, default: 4 },
    color: { type: String, default: "unspecified" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }, // allow virtuals to show in JSON output
    toObject: { virtuals: true },
  }
);

/* ---------- VIRTUAL FIELD: feedbacks ---------- */
// This will allow us to populate feedbacks whenever we fetch a car
carSchema.virtual("feedbacks", {
  ref: "Feedback",       // Feedback model
  localField: "_id",     // _id of Car
  foreignField: "car",   // car field in Feedback references Car._id
});

/* Optional: index for faster queries on owner or status */
carSchema.index({ owner: 1, status: 1 });

export default mongoose.model("Car", carSchema);
