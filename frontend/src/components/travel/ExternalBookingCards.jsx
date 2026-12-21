import { useId, useState } from "react";
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { FlightTakeoff, Train, DirectionsBus, LocalTaxi, OpenInNew, ShieldOutlined } from "@mui/icons-material";
import { getBookingProviders } from "../../data/bookingProviders";

const icons = { flight: FlightTakeoff, train: Train, bus: DirectionsBus, cab: LocalTaxi };
const labels = { flight: "Flights", train: "Trains", bus: "Buses", cab: "Cabs" };

export default function ExternalBookingCards({ type = "all", sx, journey }) {
  const [selected, setSelected] = useState(null);
  const headingId = useId();
  const dialogId = useId();
  const descriptionId = useId();
  const providers = getBookingProviders(type);
  const close = () => setSelected(null);

  if (!providers.length) return null;

  return (
    <Box component="section" aria-labelledby={headingId} sx={{ mt: 3, mb: 3, ...sx }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.6 }}>
        <Typography id={headingId} component="h2" sx={{ fontWeight: 850, fontSize: { xs: 19, sm: 23 } }}>
          {type === "all" ? "Explore external booking options" : `Find more ${labels[type].toLowerCase()} online`}
        </Typography>
        <Chip label="External providers" size="small" variant="outlined" sx={{ color: "#A8C9F5", borderColor: "rgba(168,201,245,.38)" }} />
      </Box>
      <Typography sx={{ fontSize: 13, color: "#ADB7CA", mb: 1.6 }}>
        Check current prices and availability on the provider’s own site. TEA does not confirm or process these external bookings.
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2,minmax(0,1fr))", lg: type === "all" ? "repeat(3,minmax(0,1fr))" : "repeat(2,minmax(0,1fr))" }, gap: 1.25 }}>
        {providers.map((provider) => {
          const Icon = icons[provider.type];
          return (
            <Box key={provider.id} sx={{ display: "flex", flexDirection: "column", gap: 1.2, p: { xs: 1.5, sm: 2 }, border: "1px solid rgba(150,170,209,.19)", borderRadius: 3, bgcolor: "#111C2E", minWidth: 0 }}>
              <Box sx={{ display: "flex", gap: 1.2, alignItems: "center" }}>
                <Box sx={{ flexShrink: 0, width: 42, height: 42, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: `${provider.accent}20`, color: provider.accent }}><Icon aria-hidden="true" /></Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800, overflowWrap: "anywhere" }}>{provider.name}</Typography>
                  <Typography sx={{ fontSize: 12, color: "#A9B6CA", mt: 0.15 }}>{provider.description}</Typography>
                </Box>
              </Box>
              <Button onClick={() => setSelected(provider)} variant="outlined" endIcon={<OpenInNew fontSize="small" />} sx={{ mt: "auto", alignSelf: "stretch", color: provider.accent, borderColor: `${provider.accent}60`, fontWeight: 750, textTransform: "none", "&:hover": { borderColor: provider.accent, bgcolor: `${provider.accent}15` } }}>
                Open {provider.name}
              </Button>
            </Box>
          );
        })}
      </Box>
      <Typography sx={{ mt: 1, fontSize: 11.5, color: "#8EA0BA" }}>Independent links. No partnership or paid promotion is currently implied.</Typography>
      <Dialog open={Boolean(selected)} onClose={close} maxWidth="xs" fullWidth aria-labelledby={dialogId} aria-describedby={descriptionId} slotProps={{ paper: { sx: { background: "#142033", color: "#F4F7FF", borderRadius: 3, border: "1px solid rgba(150,170,209,.25)" } } }}>
        {selected && (
          <>
            <DialogTitle id={dialogId} sx={{ fontWeight: 850 }}>Continue to {selected.name}?</DialogTitle>
            <DialogContent>
              <Typography id={descriptionId} sx={{ color: "#C0CADB", mb: 1.5 }}>
                You’ll leave TEA and open the provider’s website in a new tab. Their prices, availability, booking, payment, cancellation and support terms apply.
              </Typography>
              {journey && <Box sx={{ mb: 1.5, p: 1.25, border: "1px solid #344156", borderRadius: 2 }}><Typography sx={{fontWeight:800}}>Your planned route</Typography><Typography sx={{fontSize:13}}>{journey.origin || "Any origin"} → {journey.destination || "Any destination"}{journey.date ? " · " + journey.date : ""}</Typography><Typography sx={{fontSize:12,color:"#BFD0E8"}}>Please enter these details on the provider site. TEA does not transmit them.</Typography></Box>}
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, p: 1.25, bgcolor: "rgba(142,198,255,.08)", borderRadius: 2 }}>
                <ShieldOutlined sx={{ color: "#A8C9F5" }} aria-hidden="true" />
                <Typography sx={{ fontSize: 12.5, color: "#BFD0E8", overflowWrap: "anywhere" }}>{new URL(selected.url).hostname} · No TEA account or trip details are sent.</Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2.5, flexWrap: "wrap" }}>
              <Button onClick={close} autoFocus sx={{ color: "#BBC7D9", textTransform: "none" }}>Stay in TEA</Button>
              <Button component="a" href={selected.url} target="_blank" rel="noopener noreferrer" onClick={close} variant="contained" endIcon={<OpenInNew />} sx={{ textTransform: "none", fontWeight: 800 }}>Continue to {selected.name}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
