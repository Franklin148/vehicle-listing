import Car from "../models/Car.js";

const RESERVATION_MINUTES = 15;

/**
 * @route POST /api/reservations/:carId
 * @access Private
 */
export const reserveCar = async (req, res) => {
  const { carId } = req.params;

  const expiresAt = new Date(
    Date.now() + RESERVATION_MINUTES * 60 * 1000
  );

  // Atomic lock (prevents race condition)
  const car = await Car.findOneAndUpdate(
    {
      _id: carId,
      status: "available",
    },
    {
      status: "reserved",
      reservedBy: req.user._id,
      reservationExpiresAt: expiresAt,
    },
    { new: true }
  );

  if (!car) {
    return res.status(409).json({
      message: "Car is already reserved or sold",
    });
  }

  res.json({
    message: "Car reserved successfully",
    reservationExpiresAt: expiresAt,
    car,
  });
};


/**
 * @route DELETE /api/reservations/:carId
 * @access Private
 */

export const cancelReservation = async (req, res) => {
  const car = await Car.findOne({
    _id: req.params.carId,
    reservedBy: req.user._id,
    status: "reserved",
  });

  if (!car) {
    return res.status(404).json({ message: "Reservation not found" });
  }

  car.status = "available";
  car.reservedBy = null;
  car.reservationExpiresAt = null;

  await car.save();

  res.json({ message: "Reservation cancelled"});
}
