import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { IEvent } from "./event.interface";


const createEvent = async (payload: IEvent, organizerId: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};


const getAllEvents = async (search?: string) => {
  const searchValue = search ? `%${search}%` : null;

  const result = await pool.query(
    `SELECT *
     FROM events
     WHERE (
       $1::text IS NULL
       OR title ILIKE $1
       OR description ILIKE $1
     )
     ORDER BY created_at DESC`,
    [searchValue],
  );

  return result.rows;
};



const updateEvent = async (
  eventId: number,
  payload: Partial<IEvent>,
  organizerId: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event and lock its row
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    // 2. Check event ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(
        "You can only update your own event",
        403,
      );
    }

    // 3. Validate total seats
    let availableSeats = event.available_seats;

    if (payload.total_seats !== undefined) {
      if (
        !Number.isInteger(payload.total_seats) ||
        payload.total_seats <= 0
      ) {
        throw new AppError(
          "Total seats must be a positive integer",
          400,
        );
      }

      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_seats
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [eventId],
      );

      const soldSeats = Number(
        bookingResult.rows[0].sold_seats,
      );

      if (payload.total_seats < soldSeats) {
        throw new AppError(
          "Total seats cannot be less than confirmed bookings",
          400,
        );
      }

      availableSeats = payload.total_seats - soldSeats;
    }

    // 4. Update event
    const result = await client.query(
      `UPDATE events
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         available_seats = $7,
         price = COALESCE($8, price),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [
        payload.title,
        payload.description,
        payload.category,
        payload.date,
        payload.location,
        payload.total_seats,
        availableSeats,
        payload.price,
        eventId,
      ],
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



const getSingleEvent = async (eventId: number) => {
  const result = await pool.query(
    `SELECT 
       e.*,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [eventId],
  );

  if (result.rows.length === 0) {
    throw new AppError("Event not found", 404);
  }

  return result.rows[0];
};


const deleteEvent = async (eventId: number, organizerId: number) => {
  const client = await pool.connect();

  // 1. Check if the event exists
  // 2. Check event ownership
  // 3. Check for confirmed bookings
  // 4. Delete the event


  try {
    await client.query("BEGIN");

    // 1. Check if the event exists
    const eventResult = await client.query(
      `SELECT id, organizer_id
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    // 2. Check event ownership
    const event = eventResult.rows[0];

    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError("You can only delete your own event", 403);
    }

    // 3. Check for confirmed bookings
    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [eventId],
    );

    if (bookingResult.rows.length > 0) {
      throw new AppError(
        "Cannot delete event because it has confirmed bookings",
        400,
      );
    }

    // 4. Delete the event
    await client.query(
      `DELETE FROM events
       WHERE id = $1`,
      [eventId],
    );

    await client.query("COMMIT");

    return null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};




export const eventService = {
  createEvent,
  getAllEvents,
  updateEvent,
  getSingleEvent,
  deleteEvent
};