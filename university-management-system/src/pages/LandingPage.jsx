import { Box } from '@mui/material';
import AuroraBackground from '../components/common/AuroraBackground';
import LandingNavbar from '../components/layout/LandingNavbar';
import HeroSection from '../components/layout/HeroSection';
import StatsSection from '../components/layout/StatsSection';
import FeaturesSection from '../components/layout/FeaturesSection';
import { AboutSection, Footer } from '../components/layout/AboutFooter';

const LandingPage = () => (
  <Box sx={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }} className="page-fade">
    <AuroraBackground />
    <LandingNavbar />
    <Box sx={{ position: 'relative', zIndex: 1 }}>
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <AboutSection />
      <Footer />
    </Box>
  </Box>
);

export default LandingPage;
