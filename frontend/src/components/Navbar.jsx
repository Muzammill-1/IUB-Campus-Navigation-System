import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { MapPin, Menu, X } from "lucide-react";
import "../pages/pages.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("access_token");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="navbar-logo">
            <MapPin size={18} color="#fff" />
          </div>
          <div className="navbar-brand-text">
            <div className="navbar-brand-name">IUB Navigation</div>
            <div className="navbar-brand-sub">Baghdad-ul-Jadeed Campus</div>
          </div>
        </Link>

        <div className="navbar-links navbar-desktop-hide">
          {["/", "/map", "/about", "/contact"].map((path, i) => {
            const labels = ["Home", "Campus Map", "About", "Contact"];
            return (
              <Link
                key={path}
                to={path}
                className={`navbar-link ${isActive(path) ? "navbar-link-active" : ""}`}
              >
                {labels[i]}
              </Link>
            );
          })}
        </div>

        <div className="navbar-auth navbar-desktop-hide">
          {token ? (
            <>
              <button
                className="navbar-dropdown-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className="navbar-avatar">U</div> Account
              </button>
              {dropdownOpen && (
                <div className="navbar-dropdown">
                  <div className="navbar-dropdown-email">
                    {JSON.parse(localStorage.getItem("user") || "{}").email ||
                      "user@iub.edu.pk"}
                  </div>
                  <Link
                    to="/map"
                    className="navbar-dropdown-link"
                    onClick={() => setDropdownOpen(false)}
                  >
                    🗺️ Open map
                  </Link>
                  <Link
                    to="/profile"
                    className="navbar-dropdown-link"
                    onClick={() => setDropdownOpen(false)}
                  >
                    👤 Profile
                  </Link>
                  <button
                    className="navbar-dropdown-logout"
                    onClick={() => {
                      localStorage.clear();
                      navigate("/");
                    }}
                  >
                    🚪 Sign out
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-btn-signin">
                Sign in
              </Link>
              <Link to="/signup" className="navbar-btn-signup">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="navbar-mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <X size={20} color="#000" />
          ) : (
            <Menu size={20} color="#000" />
          )}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar-mobile-menu">
          {["/", "/map", "/about", "/contact"].map((path, i) => {
            const labels = ["Home", "Campus Map", "About", "Contact"];
            return (
              <Link
                key={path}
                to={path}
                className="navbar-mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                {labels[i]}
              </Link>
            );
          })}
          <div className="navbar-mobile-actions">
            {token ? (
              <button
                className="navbar-mobile-logout"
                onClick={() => {
                  localStorage.clear();
                  navigate("/");
                }}
              >
                🚪 Sign out
              </button>
            ) : (
              <>
                <Link to="/login" className="navbar-mobile-signin">
                  Sign in
                </Link>
                <Link to="/signup" className="navbar-mobile-signup">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
