import Car from "../models/Car.js";

export const clearExpiredReservations = async () => {
  const now = new Date();

  const expired = await Car.updateMany(
    {
      status: "reserved",
      reservationExpiresAt: { $lte: now },
    },
    {
      status: "available",
      reservedBy: null,
      reservationExpiresAt: null,
    }
  );

  if (expired.modifiedCount > 0) {
    console.log(`⏱ Cleared ${expired.modifiedCount} expired reservations`);
  }
};
