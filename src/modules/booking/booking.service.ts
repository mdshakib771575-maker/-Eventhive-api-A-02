
import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { ICreateBooking } from "./booking.interface";


const createBooking = async (
  payload: ICreateBooking,
  attendeeId: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { event_id, tickets_booked } = payload;

    // Validate ticket quantity
    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
      throw new AppError("Tickets booked must be a positive integer", 400);
    }

    // Find event and lock the row
    const eventResult = await client.query(
      `SELECT id, organizer_id, price, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    // Prevent organizer from booking their own event
    if (event.organizer_id === attendeeId) {
      throw new AppError("You cannot book your own event", 403);
    }

    // Check available seats
    if (event.available_seats < tickets_booked) {
      throw new AppError("Not enough available seats", 400);
    }

    // Calculate total price
    const total_price = Number(event.price) * tickets_booked;

    // Update available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // Create booking
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        event_id,
        attendeeId,
        tickets_booked,
        total_price,
        "confirmed",
      ],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
};
