import NavBar from "../components/Navbar";
import MainSection from "../components/FirstPage";
import "../styles/HomePage.css";

const currentYear = new Date().getFullYear();

function HomePage() {
  return (
    <div className="campus-homepage">
      <NavBar />

      <MainSection />

      <footer className="campus-footer">
        © {currentYear} CampusRoom |
        Campus Room Reservation System developed for our university software engineering project.
      </footer>
    </div>
  );
}

export default HomePage;

