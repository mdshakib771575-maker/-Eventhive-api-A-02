
import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { ICreateBooking } from "./booking.interface";


const createBooking = async (
  payload: ICreateBooking,
  attendeeId: number,
) => {
  const client = await pool.connect();

  // 1 Validate ticket quantity
  // 2 Find event and lock the row
  // 3 Prevent organizer from booking their own event
  // 4 Check available seats
  // 5 Calculate total price
  // 6 Update available seats
  // 7 Create booking

  try {
    await client.query("BEGIN");

    const { event_id, tickets_booked } = payload;

    // 1 Validate ticket quantity
    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
      throw new AppError("Tickets booked must be a positive integer", 400);
    }

    // 2 Find event and lock the row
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

    // 3 Prevent organizer from booking their own event
    if (event.organizer_id === attendeeId) {
      throw new AppError("You cannot book your own event", 403);
    }

    // 4 Check available seats
    if (event.available_seats < tickets_booked) {
      throw new AppError("Not enough available seats", 400);
    }

    // 5 Calculate total price
    const total_price = Number(event.price) * tickets_booked;

    // 6 Update available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // 7 Create booking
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

const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId],
  );

  return result.rows;
};


const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find the booking
    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    // 2. Check booking ownership
    if (Number(booking.attendee_id) !== userId) {
      throw new AppError("You can only cancel your own booking", 403);
    }

    // 3. Check booking status
    if (booking.status !== "confirmed") {
      throw new AppError("Booking is already cancelled", 400);
    }

    // 4. Restore available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    // 5. Update booking status
    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking
};
