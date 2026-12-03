import { useState, useEffect } from "react";

import { type Room } from "../types/RoomType.tsx";

import ShowUserBookings from './ShowUserBookings'

function MainSection() {
  const [rooms, setRooms] = useState<Room[]>([]);

  const [showbookings, setShowBookings] = useState<boolean>(false)

  useEffect(() => {
    fetch("/api/rooms")
      .then((res) => res.json())
      .then((data: Room[]) => setRooms(data))
      .catch((err: unknown) => console.error(err));
  }, []);

  return (
    <div className="mainSection">
      <h2>Create Booking</h2>
      <p>press the button to make room booking</p>
      <div className="buttonGroup">
        <button>Book your room</button>
        <button>Rooms' availability</button>
      </div>

      <ul>
        {rooms.map((room) => (
          <li key={room.room_id}>
            {room.room_number} (Capacity: {room.capacity})
          </li>
        ))}
      </ul>



      <button onClick={() => setShowBookings(true)}>Show my bookings</button>

      {showbookings && (
          <ShowUserBookings/>
      )}
    </div>
  );
}

export default MainSection;
