/**
 * @openapi
 * openapi: 3.0.0
 * info:
 *   title: Event Booking API
 *   version: 1.0.0
 *   description: |
 *     This API allows users to register, login, browse events, create bookings, and manage their reservations.
 *     It supports JWT-based authentication for protected routes like creating events or bookings.
 *
 * servers:
 *   - url: http://localhost:5000
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     User:
 *       type: object
 *       description: A registered user in the system
 *       properties:
 *         id:
 *           type: string
 *           example: "u12345"
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           example: "john@example.com"
 *
 *     Event:
 *       type: object
 *       description: Event details available for booking
 *       properties:
 *         id:
 *           type: string
 *           example: "e12345"
 *         title:
 *           type: string
 *           example: "Tech Conference 2025"
 *         description:
 *           type: string
 *           example: "A 3-day technology conference with workshops and networking."
 *         location:
 *           type: string
 *           example: "San Francisco, CA"
 *         date:
 *           type: string
 *           format: date-time
 *           example: "2025-12-01T09:00:00Z"
 *         availableSeats:
 *           type: integer
 *           example: 100
 *         price:
 *           type: number
 *           example: 49.99
 *
 *     Booking:
 *       type: object
 *       description: A booking made by a user for an event
 *       properties:
 *         id:
 *           type: string
 *           example: "b12345"
 *         user:
 *           $ref: '#/components/schemas/User'
 *         event:
 *           $ref: '#/components/schemas/Event'
 *         seats:
 *           type: integer
 *           example: 2
 *
 * paths:
 *   /auth/register:
 *     post:
 *       summary: Register a new user
 *       description: Create a new account by providing name, email, and password.
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - name
 *                 - email
 *                 - password
 *               properties:
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 password:
 *                   type: string
 *             example:
 *               name: "Alice Johnson"
 *               email: "alice@example.com"
 *               password: "password123"
 *       responses:
 *         '201':
 *           description: User successfully registered
 *           content:
 *             application/json:
 *               example:
 *                 id: "u12345"
 *                 name: "Alice Johnson"
 *                 email: "alice@example.com"
 *
 *   /auth/login:
 *     post:
 *       summary: User login
 *       description: Login with email and password to receive a JWT token.
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - email
 *                 - password
 *               properties:
 *                 email:
 *                   type: string
 *                 password:
 *                   type: string
 *             example:
 *               email: "alice@example.com"
 *               password: "password123"
 *       responses:
 *         '200':
 *           description: Login successful
 *           content:
 *             application/json:
 *               example:
 *                 token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *
 *   /events/list:
 *     get:
 *       summary: Get a list of events
 *       description: Fetch paginated list of available events.
 *       parameters:
 *         - in: query
 *           name: page
 *           schema:
 *             type: integer
 *             default: 1
 *           description: Page number
 *         - in: query
 *           name: limit
 *           schema:
 *             type: integer
 *             default: 10
 *           description: Number of items per page
 *       responses:
 *         '200':
 *           description: A list of upcoming events
 *           content:
 *             application/json:
 *               example:
 *                 events:
 *                   - id: "e12345"
 *                     title: "Tech Conference 2025"
 *                     description: "A 3-day tech event"
 *                     location: "San Francisco, CA"
 *                     date: "2025-12-01T09:00:00Z"
 *                     availableSeats: 100
 *                     price: 49.99
 *                   - id: "e67890"
 *                     title: "Music Festival"
 *                     description: "Live performances and entertainment"
 *                     location: "Los Angeles, CA"
 *                     date: "2025-11-20T18:00:00Z"
 *                     availableSeats: 200
 *                     price: 29.99
 *
 *   /events/create:
 *     post:
 *       summary: Create a new event (Admin only)
 *       description: Allows admin users to create an event. Requires JWT token.
 *       security:
 *         - bearerAuth: []
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Event'
 *             example:
 *               title: "AI Summit 2025"
 *               description: "A conference on Artificial Intelligence"
 *               location: "New York, NY"
 *               date: "2025-10-15T10:00:00Z"
 *               availableSeats: 150
 *               price: 99.99
 *       responses:
 *         '201':
 *           description: Event created successfully
 *           content:
 *             application/json:
 *               example:
 *                 id: "e78901"
 *                 title: "AI Summit 2025"
 *                 description: "A conference on Artificial Intelligence"
 *                 location: "New York, NY"
 *                 date: "2025-10-15T10:00:00Z"
 *                 availableSeats: 150
 *                 price: 99.99
 *
 *   /bookings/create:
 *     post:
 *       summary: Create a booking
 *       description: Book seats for an event. Requires JWT token.
 *       security:
 *         - bearerAuth: []
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - eventId
 *                 - seats
 *               properties:
 *                 eventId:
 *                   type: string
 *                 seats:
 *                   type: integer
 *             example:
 *               eventId: "e12345"
 *               seats: 2
 *       responses:
 *         '201':
 *           description: Booking created successfully
 *           content:
 *             application/json:
 *               example:
 *                 id: "b12345"
 *                 userId: "u12345"
 *                 eventId: "e12345"
 *                 seats: 2
 *
 *   /bookings/{id}/cancel:
 *     patch:
 *       summary: Cancel a booking
 *       description: Cancel an existing booking by providing its ID. Requires JWT token.
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *           description: Booking ID
 *       responses:
 *         '200':
 *           description: Booking cancelled successfully
 *           content:
 *             application/json:
 *               example:
 *                 message: "Booking cancelled successfully"
 */
export default {};
