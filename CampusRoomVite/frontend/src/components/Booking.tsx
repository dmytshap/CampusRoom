
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { type Room } from "../types/RoomType";
import { type Booking } from "../types/BookingType";
import { useAuth } from "../contexts/AuthContext";


function BookingComponent() {
  const { user } = useAuth();

  const [localToday] = useState(() => {
  const today = new Date();

  return new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];
});

  const [formData, setFormData] = useState({
    date: "",
    startTime: "",
    endTime: "",
  });

  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState(0);
  const [search, setSearch] = useState("");
  const [minCapacity, setMinCapacity] = useState(0);
  const [showRooms, setShowRooms] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedRoom = rooms.find(
    (room) => room.room_id === selectedRoomId
  );

  const filteredRooms = rooms.filter((room) => {
    return (
      room.room_number
        .toLowerCase()
        .includes(search.toLowerCase().trim()) &&
      room.capacity >= minCapacity
    );
  });

  const startDate = new Date(
    `${formData.date}T${formData.startTime}`
  );

  const endDate = new Date(
    `${formData.date}T${formData.endTime}`
  );

  const durationMinutes =
    (endDate.getTime() - startDate.getTime()) / 60000;

  const duration =
    durationMinutes > 0
      ? `${Math.floor(durationMinutes / 60)}h ${
          durationMinutes % 60
        }min`
      : "—";

  const formattedDate = formData.date
    ? new Date(`${formData.date}T00:00`).toLocaleDateString(
        "en-GB",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      )
    : "Not selected";

  const currentStep = selectedRoom ? 3 : showRooms ? 2 : 1;

  function updateField(
    field: "date" | "startTime" | "endTime",
    value: string
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setShowRooms(false);
    setSelectedRoomId(0);
    setError("");
    setSuccess("");
  }

  function validateTimeSlot(): boolean {
    if (
      !formData.date ||
      !formData.startTime ||
      !formData.endTime
    ) {
      setError("Please select a date, start time and end time.");
      return false;
    }

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      setError("Please enter a valid date and time.");
      return false;
    }

    if (startDate.getTime() < Date.now()) {
      setError("The booking cannot start in the past.");
      return false;
    }

    if (endDate <= startDate) {
      setError("End time must be after start time.");
      return false;
    }

    if (
      formData.startTime < "08:00" ||
      formData.startTime > "16:00" ||
      formData.endTime < "09:00" ||
      formData.endTime > "17:00"
    ) {
      setError("Bookings must follow campus opening hours.");
      return false;
    }

    return true;
  }

  async function fetchRooms() {
    setError("");
    setSuccess("");

    if (!validateTimeSlot()) return;

    setLoadingRooms(true);
    setShowRooms(false);
    setSelectedRoomId(0);

    try {
      const response = await fetch("/api/rooms", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to retrieve campus rooms.");
      }

      const data: Room[] = await response.json();

      setRooms(data);
      setShowRooms(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading rooms."
      );
    } finally {
      setLoadingRooms(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    if (!user) {
      setError("Please log in before making a booking.");
      return;
    }

    if (!validateTimeSlot()) return;

    if (!selectedRoom || !showRooms) {
      setError("Please select a room.");
      return;
    }

    const newBooking: Booking = {
      user_id: user.user_id,
      room_id: selectedRoom.room_id,
      start_time: startDate.toISOString(),
      end_time: endDate.toISOString(),
      created_at: new Date().toISOString(),
    };

    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(newBooking),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          response.status === 409
            ? "This room is no longer available."
            : "Unable to complete your booking. Please try again."
        );
      }

      setSuccess(
        `Room ${selectedRoom.room_number} booked successfully. ` +
        `Booking reference: #${data.booking_id}`
      );

      setSelectedRoomId(0);
      setShowRooms(false);
      setSearch("");
      setMinCapacity(0);

      setFormData({
        date: "",
        startTime: "",
        endTime: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Booking failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="booking-content">
      <div className="booking-breadcrumb">
        <Link to="/homepage">Home</Link>
        <span>/</span>
        <span>Book a room</span>
      </div>

      <header className="booking-heading">
        <h1>Book a room</h1>
         {/*<p>
          Reserve the right campus space in a few simple steps.
        </p>*/}
      </header>

      <div className="booking-steps">
        {["Date & time", "Select room", "Confirm booking"].map(
          (label, index) => (
            <div
              key={label}
              className={`booking-step ${
                currentStep === index + 1
                  ? "step-active"
                  : ""
              } ${
                currentStep > index + 1
                  ? "step-complete"
                  : ""
              }`}
            >
              <span className="step-number">
                {currentStep > index + 1 ? "✓" : index + 1}
              </span>
              <span>{label}</span>
            </div>
          )
        )}
      </div>

      {error && (
        <div className="booking-alert booking-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div
          className="booking-alert booking-success"
          role="status"
        >
          <strong>Booking confirmed!</strong>
          <p>{success}</p>
          <Link to="/homepage">Return to homepage →</Link>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="booking-layout">
          <div className="booking-form-column">

            {/* STEP 1 */}
            <section className="booking-panel">
              <h2>1. Choose date and time</h2>
              <p className="panel-description">
                Select your preferred reservation period.
              </p>

              <fieldset
                className="booking-fields"
                disabled={submitting || loadingRooms}
              >
                <div className="booking-field">
                  <label htmlFor="booking-date">
                    Booking date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={localToday}
                    value={formData.date}
                    onChange={(e) =>
                      updateField("date", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="booking-field">
                  <label htmlFor="start-time">
                    Start time
                  </label>
                  <input
                    id="start-time"
                    type="time"
                    min="08:00"
                    max="16:00"
                    value={formData.startTime}
                    onChange={(e) =>
                      updateField("startTime", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="booking-field">
                  <label htmlFor="end-time">
                    End time
                  </label>
                  <input
                    id="end-time"
                    type="time"
                    min="09:00"
                    max="17:00"
                    value={formData.endTime}
                    onChange={(e) =>
                      updateField("endTime", e.target.value)
                    }
                    required
                  />
                </div>
              </fieldset>

              <p className="booking-hint">
                Campus booking hours: 08:00 – 17:00
              </p>

              <button
                type="button"
                className="booking-primary"
                onClick={fetchRooms}
                disabled={loadingRooms || submitting}
              >
                {loadingRooms ? "Loading rooms..." : "Find rooms →"}
              </button>
            </section>

            {/* STEP 2 */}
            <section className="booking-panel">
              <h2>2. Select your room</h2>
              <p className="panel-description">
                Choose a campus room that meets your needs.
              </p>

              {!showRooms ? (
                <div className="booking-empty">
                  <span className="empty-icon">▦</span>
                  <h3>No rooms displayed yet</h3>
                  <p>
                    Choose a date and time, then click Find rooms.
                  </p>
                </div>
              ) : (
                <>
                  <div className="booking-filters">
                    <input
                      type="search"
                      aria-label="Search room number"
                      placeholder="Search room number..."
                      value={search}
                      disabled={submitting}
                      onChange={(e) =>
                        setSearch(e.target.value)
                      }
                    />

                    <select
                      aria-label="Minimum capacity"
                      value={minCapacity}
                      disabled={submitting}
                      onChange={(e) =>
                        setMinCapacity(Number(e.target.value))
                      }
                    >
                      <option value={0}>All capacities</option>
                      <option value={10}>10+ people</option>
                      <option value={30}>30+ people</option>
                      <option value={50}>50+ people</option>
                      <option value={100}>100+ people</option>
                    </select>
                  </div>

                  <p className="booking-hint">
                    {filteredRooms.length} rooms found.
                    Time-slot availability is not yet verified.
                  </p>

                  <div className="booking-room-list">
                    {filteredRooms.map((room) => (
                      <label
                        key={room.room_id}
                        className={`booking-room ${
                          selectedRoomId === room.room_id
                            ? "room-selected"
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="selectedRoom"
                          value={room.room_id}
                          checked={
                            selectedRoomId === room.room_id
                          }
                          disabled={submitting}
                          onChange={() =>
                            setSelectedRoomId(room.room_id)
                          }
                        />

                        <div className="booking-room-info">
                          <strong>{room.room_number}</strong>
                          <span>
                            {room.room_type || "Campus room"}
                          </span>
                        </div>

                        <span className="capacity-label">
                          {room.capacity} people
                        </span>
                      </label>
                    ))}
                  </div>

                  {filteredRooms.length === 0 && (
                    <div className="booking-empty">
                      No rooms match your search.
                    </div>
                  )}
                </>
              )}
            </section>
          </div>

          {/* STEP 3 — BOOKING SUMMARY */}
          <aside className="booking-summary booking-panel">
            <h2>Booking summary</h2>
            {/*<p className="panel-description">
              Review your reservation details.
            </p>*/}

            <div className="summary-room">
              <span>Selected room</span>
              <strong>
                {selectedRoom?.room_number || "No room selected"}
              </strong>

              {selectedRoom && (
                <small>
                  Capacity: {selectedRoom.capacity} people
                </small>
              )}
            </div>

            <div className="summary-details">
              <div>
                <span>Date</span>
                <strong>{formattedDate}</strong>
              </div>

              <div>
                <span>Start time</span>
                <strong>{formData.startTime || "—"}</strong>
              </div>

              <div>
                <span>End time</span>
                <strong>{formData.endTime || "—"}</strong>
              </div>

              <div>
                <span>Duration</span>
                <strong>{duration}</strong>
              </div>

              <div>
                <span>Reserved by</span>
                <strong>{user?.username || "—"}</strong>
              </div>
            </div>

            <button
              type="submit"
              className="booking-primary"
              disabled={
                !selectedRoom ||
                !showRooms ||
                !user ||
                submitting ||
                loadingRooms
              }
            >
              {submitting
                ? "Confirming booking..."
                : "Confirm booking"}
            </button>

            {/*<p className="summary-note">
              Review your details before confirming.
            </p>*/}
          </aside>
        </div>
      </form>
    </main>
  );
}

export default BookingComponent;
