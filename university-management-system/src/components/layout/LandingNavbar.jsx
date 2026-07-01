import { useState, useEffect } from 'react';
import { Box, Container, Stack, Typography, Button, IconButton, Drawer } from '@mui/material';
import { motion } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import { useNavigate } from 'react-router-dom';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Contact', href: '#contact' },
];

const LandingNavbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Box
      component={motion.header}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        transition: 'all 300ms cubic-bezier(0.16,1,0.3,1)',
        background: scrolled ? 'var(--glass-bg)' : 'transparent',
        backdropFilter: scrolled ? 'var(--glass-blur)' : 'none',
        borderBottom: scrolled ? '1px solid var(--glass-border)' : '1px solid transparent',
      }}
    >
      <Container maxWidth="lg">
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.2}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '11px',
                display: 'grid',
                placeItems: 'center',
                background: 'var(--grad-primary)',
                boxShadow: 'var(--shadow-glow-indigo)',
              }}
            >
              <SchoolRoundedIcon sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
              Aurora<Box component="span" sx={{ color: 'var(--indigo-400)' }}>University</Box>
            </Typography>
          </Stack>

          <Stack direction="row" spacing={4} sx={{ display: { xs: 'none', md: 'flex' } }}>
            {navLinks.map((link) => (
              <Typography
                key={link.href}
                component="a"
                href={link.href}
                sx={{
                  color: 'var(--text-secondary)',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  transition: 'color 200ms',
                  '&:hover': { color: 'var(--text-primary)' },
                }}
              >
                {link.label}
              </Typography>
            ))}
          </Stack>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button
              variant="contained"
              color="primary"
              onClick={() => navigate('/login')}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Log in
            </Button>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{ display: { xs: 'inline-flex', md: 'none' }, color: 'var(--text-primary)' }}
            >
              <MenuIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Container>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 280, background: 'var(--navy-900)', p: 3 } }}
      >
        <Stack direction="row" justifyContent="flex-end">
          <IconButton onClick={() => setMobileOpen(false)} sx={{ color: 'var(--text-primary)' }}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Stack spacing={3} sx={{ mt: 3 }}>
          {navLinks.map((link) => (
            <Typography
              key={link.href}
              component="a"
              href={link.href}
              onClick={() => setMobileOpen(false)}
              sx={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.1rem', textDecoration: 'none' }}
            >
              {link.label}
            </Typography>
          ))}
          <Button variant="contained" color="primary" fullWidth onClick={() => navigate('/login')}>
            Log in
          </Button>
        </Stack>
      </Drawer>
    </Box>
  );
};

export default LandingNavbar;
