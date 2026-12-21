import { Box, Typography } from "@mui/material";
import { FlightTakeoff, HotelRounded, TrainRounded, ExploreRounded } from "@mui/icons-material";
import { Link } from "react-router-dom";

const features = [
  { icon: <ExploreRounded />, label: "Discover India" },
  { icon: <HotelRounded />, label: "Find your stay" },
  { icon: <FlightTakeoff />, label: "Plan your flights" },
  { icon: <TrainRounded />, label: "Travel by rail" },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="tea-auth">
      <section className="tea-auth-story" aria-label="About TravelEase">
        <div className="tea-auth-art" aria-hidden="true">
          <svg viewBox="0 0 700 800" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#172b46"/><stop offset="1" stopColor="#0c1125"/></linearGradient>
              <linearGradient id="mountain" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#496c91"/><stop offset="1" stopColor="#152a47"/></linearGradient>
              <linearGradient id="lake" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#225d6c"/><stop offset="1" stopColor="#172141"/></linearGradient>
            </defs>
            <rect width="700" height="800" fill="url(#sky)"/>
            <circle cx="515" cy="248" r="95" fill="#f9ad88" opacity=".88"/>
            <circle cx="515" cy="248" r="120" fill="none" stroke="#f9ad88" opacity=".18"/>
            <path d="M0 520 158 295 222 384 328 233 492 476 605 319 700 407V800H0Z" fill="url(#mountain)"/>
            <path d="m244 353 84-120 94 140-81-43-22 22-27-27Z" fill="#c6d9ec" opacity=".84"/>
            <path d="M0 532 130 433 240 522 365 414 490 507 626 445 700 492V800H0Z" fill="#152c46"/>
            <path d="M0 600Q205 484 385 591T700 560V800H0Z" fill="url(#lake)"/>
            <path d="M-15 666Q135 605 308 660T715 635M-20 710Q180 656 355 708T725 690" stroke="#8eb9cb" opacity=".2" fill="none" strokeWidth="2"/>
            <path d="M72 365Q220 120 482 176T644 394" stroke="#b1a7ff" strokeDasharray="5 13" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            <circle cx="72" cy="365" r="7" fill="#c8bbff"/><circle cx="644" cy="394" r="7" fill="#f9ad88"/>
          </svg>
        </div>
        <div className="tea-auth-story-content">
          <div className="tea-brand"><span className="tea-brand-mark"><FlightTakeoff /></span><div><strong>TEA</strong><small>Travel Easy Around</small></div></div>
          <div className="tea-auth-message">
            <span className="tea-kicker">YOUR JOURNEY STARTS HERE</span>
            <h1>Go further.<br/>Travel <em>easier.</em></h1>
            <p>Discover new places, plan your next adventure, and keep every journey in one place.</p>
            <div className="tea-auth-features">{features.map(({ icon, label }) => <span key={label}>{icon}{label}</span>)}</div>
          </div>
          <div className="tea-story-caption"><span>TRAVELEASE ATLAS</span><span>Explore · Plan · Travel</span></div>
        </div>
      </section>
      <section className="tea-auth-form-section">
        <div className="tea-auth-form">
          <Link to="/" className="tea-brand tea-auth-mobile-brand" aria-label="TravelEase home"><span className="tea-brand-mark"><FlightTakeoff /></span><div><strong>TEA</strong><small>Travel Easy Around</small></div></Link>
          <Typography component="p" className="tea-kicker" sx={{ mb: 1.5 }}>YOUR TRAVEL COMPANION</Typography>
          <Typography component="h2" sx={{ fontSize: { xs: "1.9rem", sm: "2.35rem" }, fontWeight: 700, letterSpacing: "-.055em", lineHeight: 1.16 }}>{title}</Typography>
          <Typography sx={{ color: "#a5b0c4", mt: 1.2, mb: 3.5, fontSize: ".95rem" }}>{subtitle}</Typography>
          {children}
          <Box className="tea-auth-footer">{footer}</Box>
          <Typography sx={{ mt: 4, color: "#8490a4", fontSize: ".75rem", textAlign: "center" }}>TravelEase Atlas · Travel Easy Around</Typography>
        </div>
      </section>
    </main>
  );
}
