import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  Grid,
  Paper,
  Container,
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Card,
  CardContent,
  CardMedia,
  Avatar,
  Chip,
  Divider,
  Fade,
  Stack,
  useScrollTrigger,
  Fab,
  Rating,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import RecyclingIcon from "@mui/icons-material/Recycling";
import DevicesIcon from "@mui/icons-material/Devices";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import MenuIcon from "@mui/icons-material/Menu";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import EnergySavingsLeafIcon from "@mui/icons-material/EnergySavingsLeaf";
import SecurityIcon from "@mui/icons-material/Security";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import VerifiedIcon from "@mui/icons-material/Verified";
import GroupsIcon from "@mui/icons-material/Groups";
import PublicIcon from "@mui/icons-material/Public";
import ComputerIcon from "@mui/icons-material/Computer";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import TvIcon from "@mui/icons-material/Tv";
import PrintIcon from "@mui/icons-material/Print";
import BatteryChargingFullIcon from "@mui/icons-material/BatteryChargingFull";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { keyframes } from "@mui/system";

// Animations
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-15px); }
`;

const slideInLeft = keyframes`
  from { opacity: 0; transform: translateX(-60px); }
  to { opacity: 1; transform: translateX(0); }
`;

const slideInRight = keyframes`
  from { opacity: 0; transform: translateX(60px); }
  to { opacity: 1; transform: translateX(0); }
`;

// Scroll to top component
function ScrollTop({ children }) {
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 100 });

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Fade in={trigger}>
      <Box
        onClick={handleClick}
        sx={{ position: "fixed", bottom: 24, right: 24, zIndex: 1000 }}
      >
        {children}
      </Box>
    </Fade>
  );
}

// Animated Counter
function AnimatedCounter({ end, duration = 2000, suffix = "" }) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isVisible) return;
    let startTime;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );
    const element = document.getElementById(`counter-${end}-${suffix}`);
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [end, suffix]);

  return (
    <span id={`counter-${end}-${suffix}`}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 50,
  });

  const navItems = ["Home", "Services", "How It Works", "About", "Contact"];

  // E-Waste Categories
  const ewasteCategories = [
    {
      icon: <ComputerIcon />,
      title: "Computers & Laptops",
      description: "Desktop PCs, laptops, servers",
      image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
      items: "15,000+ recycled",
    },
    {
      icon: <PhoneAndroidIcon />,
      title: "Mobile Devices",
      description: "Smartphones, tablets, smartwatches",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
      items: "25,000+ recycled",
    },
    {
      icon: <TvIcon />,
      title: "TVs & Monitors",
      description: "LED, LCD, CRT displays",
      image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400",
      items: "8,000+ recycled",
    },
    {
      icon: <PrintIcon />,
      title: "Printers & Scanners",
      description: "Inkjet, laser, multifunction",
      image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=400",
      items: "5,000+ recycled",
    },
    {
      icon: <BatteryChargingFullIcon />,
      title: "Batteries",
      description: "Li-ion, lead-acid, rechargeable",
      image: "https://images.unsplash.com/photo-1619641805634-98e5c399a5ed?w=400",
      items: "50,000+ recycled",
    },
    {
      icon: <SportsEsportsIcon />,
      title: "Gaming Equipment",
      description: "Consoles, controllers, accessories",
      image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400",
      items: "3,000+ recycled",
    },
  ];

  // Features
  const features = [
    {
      icon: <LocalShippingIcon />,
      title: "Free Doorstep Pickup",
      description: "Schedule a convenient pickup time and we'll collect your e-waste at no extra cost.",
      color: "#4CAF50",
    },
    {
      icon: <SecurityIcon />,
      title: "Certified Data Destruction",
      description: "Your data security is our priority with certified data wiping services.",
      color: "#2196F3",
    },
    {
      icon: <RecyclingIcon />,
      title: "Eco-Friendly Processing",
      description: "We follow strict environmental guidelines with zero landfill policy.",
      color: "#FF9800",
    },
    {
      icon: <VolunteerActivismIcon />,
      title: "Earn Green Rewards",
      description: "Get rewarded for recycling! Earn points for every device you recycle.",
      color: "#9C27B0",
    },
  ];

  // Process steps
  const steps = [
    {
      number: "01",
      title: "Schedule Pickup",
      description: "Fill out our simple form with device details and choose your preferred time.",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400",
    },
    {
      number: "02",
      title: "We Collect",
      description: "Our trained team arrives at your location to safely collect your e-waste.",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
    },
    {
      number: "03",
      title: "Sort & Process",
      description: "Devices are sorted, data is destroyed, and materials are separated.",
      image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400",
    },
    {
      number: "04",
      title: "Responsible Recycling",
      description: "Materials are sent to certified recyclers with proper documentation.",
      image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=400",
    },
  ];

  // Impact stats
  const impactStats = [
    {
      value: 50000,
      suffix: "+",
      label: "Devices Recycled",
      icon: <DevicesIcon />,
      description: "Saved from landfills",
    },
    {
      value: 500,
      suffix: "T",
      label: "E-Waste Processed",
      icon: <RecyclingIcon />,
      description: "Properly recycled",
    },
    {
      value: 25000,
      suffix: "+",
      label: "Happy Customers",
      icon: <GroupsIcon />,
      description: "Individuals & businesses",
    },
    {
      value: 100,
      suffix: "+",
      label: "Cities Covered",
      icon: <PublicIcon />,
      description: "Nationwide network",
    },
  ];

  // Testimonials
  const testimonials = [
    {
      name: "Rajesh Kumar",
      role: "IT Manager, TechCorp",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      rating: 5,
      review: "We had 200+ old computers to dispose of. EcoRecycle handled everything professionally.",
    },
    {
      name: "Priya Sharma",
      role: "Environmental Activist",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      rating: 5,
      review: "Finally found a trustworthy e-waste recycler! Their process is transparent and commendable.",
    },
    {
      name: "Amit Patel",
      role: "Small Business Owner",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      rating: 5,
      review: "Quick pickup, great service, and I even earned rewards! Highly recommend to everyone.",
    },
  ];

  // E-waste facts
  const ewasteFacts = [
    {
      icon: <WarningAmberIcon />,
      stat: "50M+",
      title: "Tonnes Generated",
      description: "Global e-waste yearly",
    },
    {
      icon: <AutorenewIcon />,
      stat: "17%",
      title: "Properly Recycled",
      description: "Rest goes to landfills",
    },
    {
      icon: <EnergySavingsLeafIcon />,
      stat: "$57B",
      title: "Material Value",
      description: "Recoverable materials",
    },
  ];

  return (
    <Box sx={{ overflowX: "hidden", bgcolor: "#fafafa" }}>
      {/* NAVBAR */}
      <AppBar
        position="fixed"
        elevation={trigger ? 2 : 0}
        sx={{
          background: trigger ? "rgba(255,255,255,0.95)" : "transparent",
          backdropFilter: trigger ? "blur(20px)" : "none",
          transition: "all 0.3s ease",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar sx={{ py: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1, gap: 1 }}>
              <Box
                sx={{
                  width: 45,
                  height: 45,
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <RecyclingIcon sx={{ color: "white", fontSize: 28 }} />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  fontWeight={800}
                  sx={{ color: trigger ? "#1a1a1a" : "white", lineHeight: 1.1 }}
                >
                  EcoRecycle
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: trigger ? "#666" : "rgba(255,255,255,0.8)", fontSize: "0.65rem" }}
                >
                  E-Waste Management
                </Typography>
              </Box>
            </Box>

            {/* Desktop Nav */}
            <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1, alignItems: "center" }}>
              {navItems.map((item) => (
                <Button
                  key={item}
                  sx={{
                    color: trigger ? "#333" : "white",
                    fontWeight: 500,
                    px: 2,
                    "&:hover": {
                      background: trigger ? "rgba(39, 174, 96, 0.1)" : "rgba(255,255,255,0.15)",
                    },
                  }}
                >
                  {item}
                </Button>
              ))}
              <Button
                variant="contained"
                onClick={() => navigate("/login")}
                sx={{
                  ml: 2,
                  px: 3,
                  py: 1,
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                  fontWeight: 600,
                  textTransform: "none",
                  boxShadow: "0 4px 15px rgba(39, 174, 96, 0.3)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #219a52, #27ae60)",
                  },
                }}
              >
                Login
              </Button>
            </Box>

            {/* Mobile Menu */}
            <IconButton
              sx={{ display: { md: "none" }, color: trigger ? "#27ae60" : "white" }}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 280 } }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <RecyclingIcon sx={{ color: "#27ae60", fontSize: 28 }} />
              <Typography variant="h6" fontWeight={700} color="#27ae60">
                EcoRecycle
              </Typography>
            </Box>
            <IconButton onClick={() => setMobileOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <List>
            {navItems.map((item) => (
              <ListItem
                button
                key={item}
                onClick={() => setMobileOpen(false)}
                sx={{ borderRadius: 2, mb: 0.5 }}
              >
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
          <Button
            fullWidth
            variant="contained"
            sx={{
              mt: 2,
              py: 1.5,
              borderRadius: 2,
              background: "linear-gradient(135deg, #27ae60, #2ecc71)",
            }}
            onClick={() => navigate("/login")}
          >
            Login
          </Button>
        </Box>
      </Drawer>

      {/* ============================================ */}
      {/* HERO SECTION - FIXED HORIZONTAL LAYOUT */}
      {/* ============================================ */}
      <Box
        sx={{
          minHeight: "100vh",
          position: "relative",
          display: "flex",
          alignItems: "center",
          background: "linear-gradient(135deg, #0d3320 0%, #1a5f38 50%, #27ae60 100%)",
          overflow: "hidden",
          py: { xs: 12, sm: 8, md: 0 },
        }}
      >
        {/* Floating Elements - Hidden on mobile */}
        {[...Array(5)].map((_, i) => (
          <Box
            key={i}
            sx={{
              position: "absolute",
              width: 120,
              height: 120,
              borderRadius: "50%",
              border: "2px solid rgba(255,255,255,0.1)",
              animation: `${float} ${5 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.7}s`,
              top: `${15 + i * 15}%`,
              left: `${5 + i * 18}%`,
              display: { xs: "none", lg: "block" },
            }}
          />
        ))}

        <Container maxWidth="lg">
          {/* HORIZONTAL FLEX LAYOUT */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" }, // Column on mobile, Row on tablet+
              alignItems: "center",
              justifyContent: "space-between",
              gap: { xs: 4, sm: 4, md: 6 },
            }}
          >
            {/* LEFT - Text Content */}
            <Box
              sx={{
                flex: { sm: "1 1 50%", md: "1 1 55%" },
                maxWidth: { sm: "50%", md: "55%" },
                animation: `${slideInLeft} 1s ease-out`,
                textAlign: { xs: "center", sm: "left" },
              }}
            >
              <Chip
                icon={<EnergySavingsLeafIcon sx={{ color: "#fff !important" }} />}
                label="India's Trusted E-Waste Recycler"
                sx={{
                  background: "rgba(255,255,255,0.15)",
                  color: "white",
                  mb: 3,
                  py: 2.5,
                  px: 1,
                  fontSize: { xs: "0.75rem", sm: "0.85rem" },
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              />

              <Typography
                variant="h2"
                fontWeight={800}
                sx={{
                  color: "white",
                  fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem", lg: "3.5rem" },
                  lineHeight: 1.1,
                  mb: 3,
                }}
              >
                Don't Trash It,
                <Box
                  component="span"
                  sx={{
                    display: "block",
                    background: "linear-gradient(90deg, #a8e6cf, #56ab2f)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Recycle It!
                </Box>
              </Typography>

              <Typography
                sx={{
                  color: "rgba(255,255,255,0.85)",
                  mb: 4,
                  fontWeight: 400,
                  lineHeight: 1.8,
                  fontSize: { xs: "0.95rem", md: "1.1rem" },
                }}
              >
                Give your old electronics a new life. We provide free doorstep pickup, 
                certified data destruction, and eco-friendly recycling.
              </Typography>

              <Stack 
                direction={{ xs: "column", sm: "row" }} 
                spacing={2} 
                sx={{ mb: 4 }}
                justifyContent={{ xs: "center", sm: "flex-start" }}
              >
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate("/register")}
                  sx={{
                    py: 1.5,
                    px: 3,
                    borderRadius: 2,
                    background: "white",
                    color: "#27ae60",
                    fontWeight: 700,
                    fontSize: { xs: "0.9rem", md: "1rem" },
                    textTransform: "none",
                    boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
                    "&:hover": {
                      background: "#f5f5f5",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  Schedule Free Pickup
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<PlayArrowIcon />}
                  sx={{
                    py: 1.5,
                    px: 3,
                    borderRadius: 2,
                    borderColor: "rgba(255,255,255,0.5)",
                    borderWidth: 2,
                    color: "white",
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "white",
                      borderWidth: 2,
                      background: "rgba(255,255,255,0.1)",
                    },
                  }}
                >
                  Watch Demo
                </Button>
              </Stack>

              {/* Trust Indicators */}
              <Stack 
                direction="row" 
                spacing={2} 
                flexWrap="wrap" 
                useFlexGap
                justifyContent={{ xs: "center", sm: "flex-start" }}
              >
                {[
                  { icon: <CheckCircleIcon />, text: "Free Pickup" },
                  { icon: <SecurityIcon />, text: "Data Safe" },
                  { icon: <VerifiedIcon />, text: "Certified" },
                ].map((item, i) => (
                  <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {React.cloneElement(item.icon, { sx: { color: "#a8e6cf", fontSize: 18 } })}
                    <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: "0.85rem" }}>
                      {item.text}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* RIGHT - Image Content */}
            <Box
              sx={{
                flex: { sm: "1 1 45%", md: "1 1 45%" },
                maxWidth: { sm: "45%", md: "45%" },
                width: "100%",
                animation: `${slideInRight} 1s ease-out`,
                position: "relative",
              }}
            >
              <Box
                sx={{
                  position: "relative",
                  borderRadius: 4,
                  overflow: "hidden",
                  boxShadow: "0 30px 60px rgba(0,0,0,0.3)",
                }}
              >
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800"
                  alt="E-Waste Recycling"
                  sx={{
                    width: "100%",
                    height: { xs: 250, sm: 300, md: 400 },
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)",
                  }}
                />

                {/* Stats Overlay */}
                <Stack
                  direction="row"
                  spacing={2}
                  sx={{
                    position: "absolute",
                    bottom: 15,
                    left: 15,
                    right: 15,
                  }}
                >
                  <Paper sx={{ p: 1.5, borderRadius: 2, flex: 1, textAlign: "center" }}>
                    <Typography variant="h6" fontWeight={800} color="#27ae60">
                      50K+
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Devices
                    </Typography>
                  </Paper>
                  <Paper sx={{ p: 1.5, borderRadius: 2, flex: 1, textAlign: "center" }}>
                    <Typography variant="h6" fontWeight={800} color="#27ae60">
                      500T
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Recycled
                    </Typography>
                  </Paper>
                </Stack>
              </Box>

              {/* Floating Card */}
              <Paper
                elevation={8}
                sx={{
                  position: "absolute",
                  top: -15,
                  right: { xs: 5, md: -15 },
                  p: 1.5,
                  borderRadius: 2,
                  animation: `${float} 4s ease-in-out infinite`,
                  display: { xs: "none", sm: "flex" },
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <EnergySavingsLeafIcon sx={{ color: "white", fontSize: 20 }} />
                </Box>
                <Box>
                  <Typography fontWeight={700} fontSize="0.8rem" color="#27ae60">
                    Eco Certified
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ISO 14001
                  </Typography>
                </Box>
              </Paper>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* E-WASTE FACTS SECTION - HORIZONTAL */}
      {/* ============================================ */}
      <Box sx={{ py: { xs: 6, md: 8 }, background: "#fff3e0" }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              alignItems: "stretch",
              gap: 3,
            }}
          >
            {/* Left Text */}
            <Box 
              sx={{ 
                flex: { md: "0 0 25%" },
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                textAlign: { xs: "center", md: "left" },
                mb: { xs: 2, md: 0 },
              }}
            >
              <Typography variant="h4" fontWeight={800} sx={{ mb: 2 }}>
                The E-Waste
                <Box component="span" sx={{ color: "#e65100" }}> Crisis</Box>
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                Electronic waste is the fastest-growing waste stream globally.
              </Typography>
            </Box>
            
            {/* Right Cards - Horizontal */}
            <Box 
              sx={{ 
                flex: { md: "1 1 75%" },
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
              }}
            >
              {ewasteFacts.map((fact, index) => (
                <Paper
                  key={index}
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 3,
                    background: "white",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 60,
                      height: 60,
                      borderRadius: 2,
                      background: "#fff3e0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2,
                    }}
                  >
                    {React.cloneElement(fact.icon, { sx: { color: "#e65100", fontSize: 30 } })}
                  </Box>
                  <Typography variant="h3" fontWeight={800} color="#e65100">
                    {fact.stat}
                  </Typography>
                  <Typography fontWeight={600} sx={{ mt: 1 }}>
                    {fact.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {fact.description}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* IMPACT STATS SECTION */}
      {/* ============================================ */}
      <Box sx={{ py: { xs: 8, md: 10 }, background: "white" }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Chip
              label="Our Impact"
              sx={{ background: "#e8f5e9", color: "#27ae60", fontWeight: 600, mb: 2 }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              Making a Real Difference
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Every device recycled contributes to a cleaner planet
            </Typography>
          </Box>

          {/* Stats Row - Always Horizontal */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              flexWrap: "wrap",
              gap: 3,
              justifyContent: "center",
            }}
          >
            {impactStats.map((stat, index) => (
              <Paper
                key={index}
                elevation={0}
                sx={{
                  p: { xs: 3, md: 4 },
                  textAlign: "center",
                  borderRadius: 4,
                  border: "2px solid #e8f5e9",
                  flex: { xs: "1 1 45%", sm: "1 1 22%", md: "1 1 22%" },
                  minWidth: { xs: 140, sm: 180 },
                  maxWidth: { sm: 250 },
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: "#27ae60",
                    transform: "translateY(-8px)",
                    boxShadow: "0 20px 40px rgba(39, 174, 96, 0.15)",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #e8f5e9, #c8e6c9)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                  }}
                >
                  {React.cloneElement(stat.icon, { sx: { fontSize: 28, color: "#27ae60" } })}
                </Box>
                <Typography 
                  variant="h4" 
                  fontWeight={800} 
                  color="#27ae60"
                >
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </Typography>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 1 }}>
                  {stat.label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.description}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* E-WASTE CATEGORIES SECTION */}
      {/* ============================================ */}
      <Box sx={{ py: { xs: 8, md: 10 }, background: "#f8fdf9" }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Chip
              label="What We Accept"
              sx={{
                background: "white",
                color: "#27ae60",
                fontWeight: 600,
                mb: 2,
                border: "1px solid #e8f5e9",
              }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              We Recycle All Electronics
            </Typography>
            <Typography variant="h6" color="text.secondary">
              From smartphones to servers, we handle all types responsibly
            </Typography>
          </Box>

          {/* Categories Grid - Responsive */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            {ewasteCategories.map((category, index) => (
              <Card
                key={index}
                elevation={0}
                sx={{
                  borderRadius: 4,
                  overflow: "hidden",
                  border: "1px solid #e0e0e0",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.4s ease",
                  cursor: "pointer",
                  "&:hover": {
                    transform: "translateY(-10px)",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
                    "& .category-image": {
                      transform: "scale(1.1)",
                    },
                  },
                }}
              >
                <Box sx={{ position: "relative", overflow: "hidden" }}>
                  <CardMedia
                    component="img"
                    height="180"
                    image={category.image}
                    alt={category.title}
                    className="category-image"
                    sx={{ transition: "transform 0.4s ease" }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(to top, rgba(39,174,96,0.7) 0%, transparent 60%)",
                    }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      top: 15,
                      left: 15,
                      width: 50,
                      height: 50,
                      borderRadius: 2,
                      background: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                    }}
                  >
                    {React.cloneElement(category.icon, { sx: { color: "#27ae60", fontSize: 26 } })}
                  </Box>
                  <Chip
                    label={category.items}
                    size="small"
                    sx={{
                      position: "absolute",
                      bottom: 15,
                      right: 15,
                      background: "white",
                      fontWeight: 600,
                    }}
                  />
                </Box>
                <CardContent sx={{ p: 3, flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {category.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {category.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* FEATURES SECTION - TEXT LEFT, CARDS RIGHT (HORIZONTAL) */}
      {/* ============================================ */}
      <Box sx={{ py: { xs: 8, md: 10 }, background: "white" }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              alignItems: "center",
              gap: { xs: 4, md: 6 },
            }}
          >
            {/* LEFT - Text */}
            <Box 
              sx={{ 
                flex: { md: "0 0 40%" },
                textAlign: { xs: "center", md: "left" },
              }}
            >
              <Chip
                label="Why Choose Us"
                sx={{ background: "#e8f5e9", color: "#27ae60", fontWeight: 600, mb: 2 }}
              />
              <Typography variant="h3" fontWeight={800} sx={{ mb: 3 }}>
                The Smarter Way to
                <Box component="span" sx={{ color: "#27ae60" }}> Recycle E-Waste</Box>
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 4, lineHeight: 1.8, fontSize: "1.1rem" }}>
                We've made e-waste recycling hassle-free with our comprehensive services. 
                From secure data destruction to eco-friendly processing, we handle everything.
              </Typography>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate("/register")}
                sx={{
                  py: 1.8,
                  px: 4,
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "1rem",
                  boxShadow: "0 8px 25px rgba(39, 174, 96, 0.3)",
                }}
              >
                Get Started Now
              </Button>
            </Box>
            
            {/* RIGHT - Feature Cards */}
            <Box 
              sx={{ 
                flex: { md: "1 1 60%" },
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                gap: 2,
              }}
            >
              {features.map((feature, index) => (
                <Paper
                  key={index}
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e0e0e0",
                    display: "flex",
                    flexDirection: "column",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      borderColor: feature.color,
                      transform: "translateY(-5px)",
                      boxShadow: `0 15px 30px ${feature.color}20`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 55,
                      height: 55,
                      borderRadius: 2,
                      background: `${feature.color}15`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2,
                    }}
                  >
                    {React.cloneElement(feature.icon, { sx: { color: feature.color, fontSize: 26 } })}
                  </Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    {feature.description}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* HOW IT WORKS SECTION */}
      {/* ============================================ */}
      <Box
        sx={{
          py: { xs: 8, md: 10 },
          background: "linear-gradient(180deg, #f8fdf9 0%, #e8f5e9 100%)",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Chip
              label="Simple Process"
              sx={{ background: "white", color: "#27ae60", fontWeight: 600, mb: 2 }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              How It Works
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Four simple steps to responsibly recycle your e-waste
            </Typography>
          </Box>

          {/* Steps - Horizontal Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(4, 1fr)",
              },
              gap: 3,
            }}
          >
            {steps.map((step, index) => (
              <Card
                key={index}
                elevation={0}
                sx={{
                  borderRadius: 4,
                  overflow: "hidden",
                  border: "1px solid #e0e0e0",
                  background: "white",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-10px)",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
                    "& .step-image": {
                      transform: "scale(1.05)",
                    },
                  },
                }}
              >
                <Box sx={{ position: "relative", overflow: "hidden" }}>
                  <CardMedia
                    component="img"
                    height="150"
                    image={step.image}
                    alt={step.title}
                    className="step-image"
                    sx={{ transition: "transform 0.4s ease" }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: "0.9rem",
                      boxShadow: "0 4px 15px rgba(39, 174, 96, 0.4)",
                    }}
                  >
                    {step.number}
                  </Box>
                </Box>
                <CardContent sx={{ p: 2.5, flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom fontSize="1rem">
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {step.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box sx={{ textAlign: "center", mt: 6 }}>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate("/register")}
              sx={{
                py: 2,
                px: 5,
                borderRadius: 2,
                background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                textTransform: "none",
                fontWeight: 700,
                fontSize: "1rem",
                boxShadow: "0 10px 30px rgba(39, 174, 96, 0.3)",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: "0 15px 40px rgba(39, 174, 96, 0.4)",
                },
              }}
            >
              Schedule Your First Pickup
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* TESTIMONIALS SECTION */}
      {/* ============================================ */}
      <Box sx={{ py: { xs: 8, md: 10 }, background: "white" }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Chip
              label="Testimonials"
              sx={{ background: "#e8f5e9", color: "#27ae60", fontWeight: 600, mb: 2 }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              What Our Customers Say
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Join thousands of satisfied customers who trust us
            </Typography>
          </Box>

          {/* Testimonials Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: "1px solid #e0e0e0",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: "#27ae60",
                    boxShadow: "0 15px 35px rgba(39, 174, 96, 0.12)",
                    transform: "translateY(-5px)",
                  },
                }}
              >
                <Rating value={testimonial.rating} readOnly sx={{ mb: 2 }} />
                <Typography
                  sx={{
                    fontStyle: "italic",
                    color: "text.secondary",
                    mb: 3,
                    lineHeight: 1.8,
                    flexGrow: 1,
                  }}
                >
                  "{testimonial.review}"
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar
                    src={testimonial.image}
                    sx={{ width: 50, height: 50, border: "3px solid #e8f5e9" }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography fontWeight={700} fontSize="0.95rem">{testimonial.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {testimonial.role}
                    </Typography>
                  </Box>
                  <VerifiedIcon sx={{ color: "#27ae60", fontSize: 20 }} />
                </Box>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* CTA SECTION */}
      {/* ============================================ */}
      <Box sx={{ py: { xs: 10, md: 12 }, position: "relative", overflow: "hidden" }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url(https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1600)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            "&::after": {
              content: '""',
              position: "absolute",
              inset: 0,
              background: "linear-gradient(135deg, rgba(13, 51, 32, 0.95) 0%, rgba(39, 174, 96, 0.9) 100%)",
            },
          }}
        />

        <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h3" fontWeight={800} color="white" sx={{ mb: 3 }}>
              Ready to Make a Difference?
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: "rgba(255,255,255,0.9)",
                mb: 5,
                maxWidth: 550,
                mx: "auto",
                lineHeight: 1.8,
              }}
            >
              Join our community of eco-conscious individuals and businesses. 
              Every device you recycle helps build a sustainable future.
            </Typography>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              justifyContent="center"
              alignItems="center"
            >
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate("/register")}
                sx={{
                  py: 2,
                  px: 5,
                  borderRadius: 2,
                  background: "white",
                  color: "#27ae60",
                  fontWeight: 700,
                  fontSize: "1rem",
                  textTransform: "none",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                  "&:hover": {
                    background: "#f5f5f5",
                    transform: "translateY(-3px)",
                  },
                }}
              >
                Start Recycling Now
              </Button>
              <Button
                variant="outlined"
                size="large"
                sx={{
                  py: 2,
                  px: 5,
                  borderRadius: 2,
                  borderColor: "rgba(255,255,255,0.5)",
                  borderWidth: 2,
                  color: "white",
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": {
                    borderColor: "white",
                    borderWidth: 2,
                    background: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                Contact Us
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* ============================================ */}
      {/* FOOTER */}
      {/* ============================================ */}
      <Box sx={{ background: "#0d1f17", color: "white", pt: 8, pb: 4 }}>
        <Container maxWidth="lg">
          {/* Footer Grid - Horizontal */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "2fr 1fr 1fr 2fr",
              },
              gap: 4,
            }}
          >
            {/* Brand */}
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #27ae60, #2ecc71)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <RecyclingIcon sx={{ color: "white", fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={800}>
                    EcoRecycle
                  </Typography>
                  <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)" }}>
                    E-Waste Management
                  </Typography>
                </Box>
              </Box>
              <Typography sx={{ color: "rgba(255,255,255,0.7)", mb: 3, lineHeight: 1.8 }}>
                India's leading e-waste management company. Making recycling simple and rewarding.
              </Typography>
              <Stack direction="row" spacing={1}>
                {[FacebookIcon, TwitterIcon, InstagramIcon, LinkedInIcon].map((Icon, i) => (
                  <IconButton
                    key={i}
                    size="small"
                    sx={{
                      color: "white",
                      background: "rgba(255,255,255,0.1)",
                      "&:hover": { background: "#27ae60" },
                    }}
                  >
                    <Icon fontSize="small" />
                  </IconButton>
                ))}
              </Stack>
            </Box>

            {/* Quick Links */}
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Quick Links
              </Typography>
              {["Home", "About Us", "Services", "Contact", "Blog"].map((item) => (
                <Typography
                  key={item}
                  sx={{
                    color: "rgba(255,255,255,0.7)",
                    mb: 1.5,
                    cursor: "pointer",
                    transition: "all 0.3s",
                    "&:hover": { color: "#2ecc71", pl: 0.5 },
                  }}
                >
                  {item}
                </Typography>
              ))}
            </Box>

            {/* Services */}
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Services
              </Typography>
              {["Home Pickup", "Business", "Data Wipe", "IT Assets", "Recycling"].map((item) => (
                <Typography
                  key={item}
                  sx={{
                    color: "rgba(255,255,255,0.7)",
                    mb: 1.5,
                    cursor: "pointer",
                    transition: "all 0.3s",
                    "&:hover": { color: "#2ecc71", pl: 0.5 },
                  }}
                >
                  {item}
                </Typography>
              ))}
            </Box>

            {/* Contact */}
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Contact Us
              </Typography>
              <Stack spacing={2}>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                  <LocationOnIcon sx={{ color: "#2ecc71", mt: 0.3, fontSize: 20 }} />
                  <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem" }}>
                    123, Green Tech Park, Electronic City, Bangalore - 560100
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <EmailIcon sx={{ color: "#2ecc71", fontSize: 20 }} />
                  <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem" }}>
                    hello@ecorecycle.in
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <PhoneIcon sx={{ color: "#2ecc71", fontSize: 20 }} />
                  <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem" }}>
                    +91 1800-123-4567
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Box>

          <Divider sx={{ my: 4, borderColor: "rgba(255,255,255,0.1)" }} />

          {/* Bottom Bar */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
              textAlign: "center",
            }}
          >
            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>
              © 2025 EcoRecycle India Pvt. Ltd. All rights reserved.
            </Typography>
            <Stack direction="row" spacing={3}>
              {["Privacy", "Terms", "Cookies"].map((item) => (
                <Typography
                  key={item}
                  sx={{
                    color: "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                    "&:hover": { color: "#2ecc71" },
                  }}
                >
                  {item}
                </Typography>
              ))}
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* Scroll to top */}
      <ScrollTop>
        <Fab
          size="medium"
          sx={{
            background: "linear-gradient(135deg, #27ae60, #2ecc71)",
            color: "white",
            boxShadow: "0 4px 20px rgba(39, 174, 96, 0.4)",
            "&:hover": {
              background: "linear-gradient(135deg, #219a52, #27ae60)",
            },
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </ScrollTop>
    </Box>
  );
}