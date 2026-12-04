
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "../styles/Navbar.css";

function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/", { replace: true });
    }
  }

  return (
    <nav className="campus-navbar">
      <NavLink to="/homepage" className="campus-brand">
        <span className="brand-icon">CR</span>
        CampusRoom
      </NavLink>

      <div className="campus-nav-links">
        <NavLink to="/homepage">Home</NavLink>
        <NavLink to="/book">Book a room</NavLink>
      </div>

      <div className="campus-user">
        <div className="user-details">
          <strong>{user?.username}</strong>
          <small>{user?.role_name}</small>
        </div>

        <button onClick={handleLogout} className="logout-btn">
          Log out
        </button>
      </div>
    </nav>
  );
}

export default NavBar;
