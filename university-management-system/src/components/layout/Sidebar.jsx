import { Box, Stack, Typography, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import { NavLink, useNavigate } from 'react-router-dom';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

const navItems = [
  { label: 'Dashboard', icon: <DashboardRoundedIcon />, to: '/dashboard' },
  { label: 'Students', icon: <GroupsRoundedIcon />, to: '/dashboard/students' },
  { label: 'Teachers', icon: <PersonRoundedIcon />, to: '/dashboard/teachers' },
  { label: 'Departments', icon: <AccountBalanceRoundedIcon />, to: '/dashboard/departments' },
  { label: 'Courses', icon: <MenuBookRoundedIcon />, to: '/dashboard/courses' },
  { label: 'Enrollments', icon: <AssignmentTurnedInRoundedIcon />, to: '/dashboard/enrollments' },
  { label: 'Reports', icon: <BarChartRoundedIcon />, to: '/dashboard/reports' },
  { label: 'Settings', icon: <SettingsRoundedIcon />, to: '/dashboard/settings' },
];

const Sidebar = ({ collapsed, onToggle, mobileOpen, onMobileClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Log out?',
      text: "You'll need to sign in again to access the console.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Log out',
      cancelButtonText: 'Cancel',
      background: 'var(--navy-900, #0b1330)',
      color: 'var(--text-primary, #f3f5fc)',
      confirmButtonColor: '#5b5fef',
      cancelButtonColor: 'rgba(255,255,255,0.15)',
    });
    if (result.isConfirmed) {
      logout();
      navigate('/login');
    }
  };

  const width = collapsed ? 84 : 268;

  return (
    <Box
      component={motion.aside}
      animate={{ width }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 40,
        background: 'var(--navy-900)',
        borderRight: '1px solid var(--glass-border)',
        display: { xs: mobileOpen ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        width: { xs: 268, md: width },
        overflow: 'hidden',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2.5, pb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.3} sx={{ overflow: 'hidden' }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: '10px',
              display: 'grid',
              placeItems: 'center',
              background: 'var(--grad-primary)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <SchoolRoundedIcon sx={{ color: '#fff', fontSize: 19 }} />
          </Box>
          {!collapsed && (
            <Typography
              component={motion.div}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              variant="subtitle1"
              sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
            >
              Aurora<Box component="span" sx={{ color: 'var(--indigo-400)' }}>Uni</Box>
            </Typography>
          )}
        </Stack>
        <Box
          component="button"
          onClick={onToggle}
          sx={{
            display: { xs: 'none', md: 'grid' },
            placeItems: 'center',
            width: 28,
            height: 28,
            borderRadius: '8px',
            border: '1px solid var(--glass-border)',
            background: 'transparent',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'transform 300ms',
            transform: collapsed ? 'rotate(180deg)' : 'none',
            '&:hover': { color: 'var(--text-primary)', borderColor: 'var(--glass-border-strong)' },
          }}
        >
          <ChevronLeftRoundedIcon sx={{ fontSize: 18 }} />
        </Box>
      </Stack>

      <Stack spacing={0.5} sx={{ px: 1.5, flex: 1, overflowY: 'auto' }}>
        {navItems.map((item) => (
          <Tooltip key={item.to} title={collapsed ? item.label : ''} placement="right">
            <Box
              component={NavLink}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onMobileClose}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 1.6,
                py: 1.3,
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'var(--text-secondary)',
                fontSize: '0.92rem',
                fontWeight: 500,
                position: 'relative',
                transition: 'all 200ms',
                '&:hover': { background: 'var(--glass-bg-light)', color: 'var(--text-primary)' },
                '&.active': {
                  background: 'linear-gradient(135deg, rgba(91,95,239,0.18), rgba(168,85,247,0.12))',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                },
              }}
            >
              <Box sx={{ display: 'flex', fontSize: 20, flexShrink: 0 }}>{item.icon}</Box>
              {!collapsed && <Box sx={{ whiteSpace: 'nowrap' }}>{item.label}</Box>}
            </Box>
          </Tooltip>
        ))}
      </Stack>

      <Box sx={{ p: 1.5, borderTop: '1px solid var(--glass-border)' }}>
        <Box
          component="button"
          onClick={handleLogout}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            width: '100%',
            px: 1.6,
            py: 1.3,
            borderRadius: '12px',
            border: 'none',
            background: 'transparent',
            color: 'var(--danger)',
            fontSize: '0.92rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'background 200ms',
            '&:hover': { background: 'rgba(248,113,113,0.1)' },
          }}
        >
          <LogoutRoundedIcon sx={{ fontSize: 20 }} />
          {!collapsed && 'Logout'}
        </Box>
      </Box>
    </Box>
  );
};

export default Sidebar;
