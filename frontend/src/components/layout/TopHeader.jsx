import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Avatar, Box, Divider, IconButton, Menu, MenuItem, Typography } from "@mui/material";
import { KeyboardArrowDown, PersonOutlineRounded, FavoriteBorder, CalendarMonthRounded, Logout, MenuRounded, FlightTakeoff } from "@mui/icons-material";
import useAuth from "../../context/useAuth";
import api from "../../services/api";
import { travelItems, accountItems, isActiveRoute } from "./navigation";

export default function TopHeader({ onMenuOpen }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [profile, setProfile] = useState(null);
  const profileOpen = Boolean(profileAnchor);

  useEffect(() => {
    let active = true;
    api.get("/profile/").then(({ data }) => { if (active) setProfile(data); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || "Traveler";
  const initials = [profile?.first_name?.[0], profile?.last_name?.[0]].filter(Boolean).join("") || "T";
  const currentPage = [...travelItems, ...accountItems].find((item) => isActiveRoute(pathname, item.path))?.label || "TravelEase";
  const closeMenu = () => setProfileAnchor(null);
  const go = (path) => { closeMenu(); navigate(path); };
  return (
    <header className="tea-top-header">
      <div className="tea-header-left">
        <IconButton className="tea-header-menu" onClick={onMenuOpen} aria-label="Open navigation"><MenuRounded /></IconButton>
        <Link className="tea-mobile-logo" to="/explore" aria-label="TEA home"><FlightTakeoff /> TEA</Link>
        <div className="tea-header-context"><span>TRAVELEASE ATLAS</span><strong>{currentPage}</strong></div>
      </div>
      <div className="tea-header-right">
        <span className="tea-currency">IN · INR ₹</span>
        <button className="tea-profile-button" onClick={(event) => setProfileAnchor(event.currentTarget)} aria-label="Account menu" aria-haspopup="menu" aria-expanded={profileOpen}>
          <Avatar src={profile?.profile_image || undefined} sx={{ width: 38, height: 38, bgcolor: "#7462ec", color: "#fff", fontWeight: 700, fontSize: ".875rem" }}>{initials}</Avatar>
          <span className="tea-profile-copy"><strong>{name}</strong><small>{profile?.role || "Traveler"}</small></span>
          <KeyboardArrowDown />
        </button>
      </div>
      <Menu anchorEl={profileAnchor} open={profileOpen} onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 230, border: "1px solid #2b3850", borderRadius: 3, bgcolor: "#121c30", backgroundImage: "none" } } }}>
        <Box sx={{ px: 2, py: 1.5 }}><Typography fontWeight={700}>{name}</Typography><Typography sx={{ color: "#a5b0c4", fontSize: ".78rem" }}>{profile?.role || "Traveler"}</Typography></Box>
        <Divider />
        <MenuItem onClick={() => go("/profile")} sx={{ gap: 1.5, minHeight: 44 }}><PersonOutlineRounded /> Profile</MenuItem>
        <MenuItem onClick={() => go("/my-bookings")} sx={{ gap: 1.5, minHeight: 44 }}><CalendarMonthRounded /> My bookings</MenuItem>
        <MenuItem onClick={() => go("/wishlist")} sx={{ gap: 1.5, minHeight: 44 }}><FavoriteBorder /> Wishlist</MenuItem>
        <Divider />
        <MenuItem onClick={() => { closeMenu(); logout(); navigate("/"); }} sx={{ gap: 1.5, color: "#ff9eae", minHeight: 44 }}><Logout /> Sign out</MenuItem>
      </Menu>
    </header>
  );
}
