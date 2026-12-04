
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { type Room } from "../types/RoomType";

function MainSection() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState("");
  const [minCapacity, setMinCapacity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/rooms")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Unable to load rooms");
        }
        return res.json();
      })
      .then((data: Room[]) => setRooms(data))
      .catch(() => setError("Unable to load campus rooms."))
      .finally(() => setLoading(false));
  }, []);

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = room.room_number
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    return matchesSearch && room.capacity >= minCapacity;
  });

  return (
    <main className="campus-content">
      <section className="campus-hero">
        {/*<span className="hero-label">
          YOUR CAMPUS. YOUR SPACE .
        </span>*/}

        <h1>Find the right space for your next idea.</h1>

        {/*<p>
          Discover campus rooms for studying,
          learning and collaboration.
        </p>*/}

        <div className="hero-actions">
          <Link to="/book" className="primary-btn">
            Book a room →
          </Link>

          <button
            className="secondary-btn"
            onClick={() =>
              document
                .getElementById("campus-rooms")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore rooms
          </button>
        </div>
      </section>

      <section id="campus-rooms" className="rooms-section">
        <h2>Explore campus rooms</h2>
         {/*<p>Find a room that fits your needs.</p>*/}

        <div className="room-filters">
          <input
            type="search"
            aria-label="Search rooms"
            placeholder="Search by room number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            aria-label="Minimum room capacity"
            value={minCapacity}
            onChange={(e) =>
              setMinCapacity(Number(e.target.value))
            }
          >
            <option value={0}>All capacities</option>
            <option value={10}>10+ people</option>
            <option value={30}>30+ people</option>
            <option value={50}>50+ people</option>
            <option value={100}>100+ people</option>
            <option value={200}>200+ people</option>
          </select>
        </div>

        {loading ? (
          <p>Loading campus rooms...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          <>
            <p className="results-count">
              {filteredRooms.length} rooms found
            </p>

            <div className="room-grid">
              {filteredRooms.map((room) => (
                <article
                  className="room-card"
                  key={room.room_id}
                >
                  <div className="room-card-header">
                    <div className="room-icon">▦</div>

                    <div>
                      <h3>{room.room_number}</h3>
                      <span>
                        {room.room_type || "Campus room"}
                      </span>
                    </div>
                  </div>

                  <p className="room-capacity">
                    Capacity: {room.capacity} people
                  </p>

                  <Link to="/book" className="room-btn">
                    Go to booking →
                  </Link>
                </article>
              ))}
            </div>

            {filteredRooms.length === 0 && (
              <p>No rooms match your search.</p>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default MainSection;