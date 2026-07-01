import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import AuroraBackground from '../components/common/AuroraBackground';

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      <AuroraBackground />

      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <Box
          onClick={() => setMobileOpen(false)}
          sx={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 39, display: { md: 'none' } }}
        />
      )}

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          ml: { xs: 0, md: collapsed ? '84px' : '268px' },
          transition: 'margin-left 300ms cubic-bezier(0.16,1,0.3,1)',
          minHeight: '100vh',
        }}
      >
        <Topbar onMobileMenuToggle={() => setMobileOpen(true)} />

        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <AnimatePresence mode="wait">
            <Box
              key={location.pathname}
              component={motion.div}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <Outlet />
            </Box>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
