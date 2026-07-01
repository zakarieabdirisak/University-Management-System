import { useState } from 'react';
import {
  Box,
  Stack,
  InputBase,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Typography,
  Divider,
  ListItemIcon,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useNavigate } from 'react-router-dom';
import { useThemeMode } from '../../context/ThemeModeContext';
import { useAuth } from '../../context/AuthContext';
import GlobalSearch from '../common/GlobalSearch';

const Topbar = ({ onMobileMenuToggle }) => {
  const { mode, toggleMode } = useThemeMode();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const initials = (user?.username || 'A U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'var(--glass-bg)',
          backdropFilter: 'var(--glass-blur)',
          borderBottom: '1px solid var(--glass-border)',
          px: { xs: 2, md: 3 },
          py: 1.5,
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1 }}>
            <IconButton onClick={onMobileMenuToggle} sx={{ display: { xs: 'inline-flex', md: 'none' } }}>
              <MenuRoundedIcon />
            </IconButton>

            <Box
              onClick={() => setSearchOpen(true)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 1,
                borderRadius: 'var(--radius-pill)',
                background: 'var(--glass-bg-light)',
                border: '1px solid var(--glass-border)',
                maxWidth: 360,
                width: '100%',
                cursor: 'pointer',
                transition: 'border-color 200ms',
                '&:hover': { borderColor: 'var(--glass-border-strong)' },
              }}
            >
              <SearchRoundedIcon sx={{ fontSize: 19, color: 'var(--text-muted)' }} />
              <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
                Search students, courses, teachers…
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1}>
            <IconButton onClick={toggleMode} sx={{ color: 'var(--text-secondary)' }}>
              {mode === 'dark' ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
            </IconButton>

            <IconButton sx={{ color: 'var(--text-secondary)' }}>
              <Badge variant="dot" color="error" overlap="circular">
                <NotificationsRoundedIcon fontSize="small" />
              </Badge>
            </IconButton>

            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.3 }}>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  background: 'var(--grad-primary)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                }}
              >
                {initials}
              </Avatar>
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            background: 'var(--navy-900)',
            backdropFilter: 'var(--glass-blur)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {user?.username || 'Admin User'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
            {user?.email || 'admin@aurora.edu'}
          </Typography>
        </Box>
        <Divider sx={{ borderColor: 'var(--glass-border)' }} />
        <MenuItem onClick={() => { setAnchorEl(null); navigate('/dashboard/settings'); }}>
          <ListItemIcon><PersonRoundedIcon fontSize="small" /></ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={() => { setAnchorEl(null); navigate('/dashboard/settings'); }}>
          <ListItemIcon><SettingsRoundedIcon fontSize="small" /></ListItemIcon>
          Settings
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--glass-border)' }} />
        <MenuItem
          onClick={() => { logout(); navigate('/login'); }}
          sx={{ color: 'var(--danger)' }}
        >
          <ListItemIcon><LogoutRoundedIcon fontSize="small" sx={{ color: 'var(--danger)' }} /></ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

export default Topbar;
