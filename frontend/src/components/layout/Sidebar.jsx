import { Drawer, IconButton, useMediaQuery } from "@mui/material";
import {
  ExploreRounded, HotelRounded, FlightRounded, TrainRounded, DirectionsBusRounded,
  LocalTaxiRounded, AutoAwesomeRounded, CalendarMonthRounded, FavoriteBorderRounded,
  RateReviewRounded, PersonOutlineRounded, LocalOfferRounded, CloseRounded, FlightTakeoff,
  ArrowOutwardRounded, MoreHorizRounded
} from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";
import { travelItems, accountItems, isActiveRoute } from "./navigation";

const icons = { explore: ExploreRounded, hotel: HotelRounded, flight: FlightRounded, train: TrainRounded,
  bus: DirectionsBusRounded, cab: LocalTaxiRounded, ai: AutoAwesomeRounded, booking: CalendarMonthRounded,
  favorite: FavoriteBorderRounded, review: RateReviewRounded, person: PersonOutlineRounded, offer: LocalOfferRounded };

function NavItem({ item, pathname, onClick }) {
  const active = isActiveRoute(pathname, item.path);
  const Icon = icons[item.icon];
  return <Link to={item.path} onClick={onClick} aria-current={active ? "page" : undefined} className={active ? "tea-nav-item is-active" : "tea-nav-item"}><Icon /><span>{item.label}</span></Link>;
}

function Navigation({ onClose, mobile, pathname }) {
  return (
    <div className="tea-side-content">
      <div className="tea-side-brand-row">
        <Link to="/explore" onClick={onClose} className="tea-brand" aria-label="TEA home">
          <span className="tea-brand-mark"><FlightTakeoff /></span><div><strong>TEA</strong><small>Travel Easy Around</small></div>
        </Link>
        {mobile && <IconButton onClick={onClose} aria-label="Close navigation"><CloseRounded /></IconButton>}
      </div>
      <nav aria-label="Travel navigation" className="tea-side-nav">
        <p className="tea-nav-label">DISCOVER</p>
        {travelItems.map((item) => <NavItem key={item.path} item={item} pathname={pathname} onClick={onClose} />)}
        <p className="tea-nav-label tea-account-label">YOUR JOURNEY</p>
        {accountItems.map((item) => <NavItem key={item.path} item={item} pathname={pathname} onClick={onClose} />)}
      </nav>
      <Link to="/offers" onClick={onClose} className="tea-nav-promo">
        <span className="tea-promo-icon"><LocalOfferRounded /></span>
        <div><strong>Travel picks</strong><small>Explore useful booking providers</small></div>
        <ArrowOutwardRounded />
      </Link>
    </div>
  );
}
export default function Sidebar({ mobileOpen, onMobileClose }) {
  const { pathname } = useLocation();
  const mobile = useMediaQuery("(max-width:1023px)");
  if (mobile) return <Drawer open={mobileOpen} onClose={onMobileClose} anchor="left" slotProps={{ paper: { sx: { width: "min(320px, 88vw)", bgcolor: "#0d1627", backgroundImage: "none" } } }}><Navigation onClose={onMobileClose} mobile pathname={pathname} /></Drawer>;
  return <aside className="tea-sidebar"><Navigation pathname={pathname} /></aside>;
}

export function MobileNavigation({ onMore }) {
  const { pathname } = useLocation();
  const items = [travelItems[0], travelItems[1], travelItems[2], accountItems[0]];
  const moreActive = [...travelItems, ...accountItems].some((item) => !items.includes(item) && isActiveRoute(pathname, item.path));
  return <nav className="tea-bottom-nav" aria-label="Quick navigation">
    {items.map((item) => <NavItem key={item.path} item={item} pathname={pathname} />)}
    <button className={moreActive ? "tea-nav-item is-active" : "tea-nav-item"} onClick={onMore} type="button" aria-label="More travel options"><MoreHorizRounded /><span>More</span></button>
  </nav>;
}
