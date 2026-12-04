
import NavBar from "../components/Navbar";
import BookingComponent from "../components/Booking";
import "../styles/BookRoomPage.css";

const currentYear = new Date().getFullYear();

function BookRoomPage() {
  return (
    <div className="booking-page">
      <NavBar />

      <BookingComponent />

      <footer className="booking-footer">
        © {currentYear} CampusRoom |
        Campus Room Reservation System developed for our university software engineering project. 
      </footer>
    </div>
  );
}

export default BookRoomPage;
