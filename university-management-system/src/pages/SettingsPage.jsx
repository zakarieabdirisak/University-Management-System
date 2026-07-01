// src/pages/SettingsPage.jsx
import { Box, Typography, Stack, Switch, FormControlLabel, Avatar, Button, Divider, MenuItem, Select, TextField, Card, CardContent, Alert, Snackbar } from '@mui/material';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import PageHeader from '../components/common/PageHeader';
import GlassCard from '../components/common/GlassCard';
import { useThemeMode } from '../context/ThemeModeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const SettingsPage = () => {
  const { mode, toggleMode } = useThemeMode();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [profileErrors, setProfileErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Load user data
  useEffect(() => {
    if (user) {
      setDisplayName(user.username || user.UserName || 'Admin User');
      setEmail(user.email || user.Email || 'admin@university.edu');
    }
  }, [user]);

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Validate profile
  const validateProfile = () => {
    const errors = {};
    if (!displayName.trim()) errors.displayName = 'Display name is required';
    if (displayName.trim().length < 2) errors.displayName = 'Display name must be at least 2 characters';
    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Validate password
  const validatePassword = () => {
    const errors = {};
    if (!currentPassword) errors.currentPassword = 'Current password is required';
    if (!newPassword) errors.newPassword = 'New password is required';
    else if (newPassword.length < 6) errors.newPassword = 'Password must be at least 6 characters';
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';
    else if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle profile update
  const handleSaveProfile = async () => {
    if (!validateProfile()) return;

    setLoading(true);
    try {
      // Update user profile via API
      const userId = user?.id || user?.Id;
      if (userId) {
        await api.put(`/User/${userId}`, {
          userName: displayName,
          role: user?.role || user?.Role || 'Admin'
        });
        toast.success('Profile updated successfully');
        setSnackbar({
          open: true,
          message: 'Profile updated successfully!',
          severity: 'success'
        });
      } else {
        toast.warning('User ID not found');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      const message = error.response?.data?.message || 'Failed to update profile';
      toast.error(message);
      setSnackbar({
        open: true,
        message: message,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle password change
  const handleChangePassword = async () => {
    if (!validatePassword()) return;

    setLoading(true);
    try {
      const userId = user?.id || user?.Id;
      if (userId) {
        // Password update endpoint
        await api.put(`/User/${userId}/password`, {
          currentPassword: currentPassword,
          newPassword: newPassword
        });
        toast.success('Password changed successfully');
        setSnackbar({
          open: true,
          message: 'Password changed successfully!',
          severity: 'success'
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordErrors({});
      } else {
        toast.warning('User ID not found');
      }
    } catch (error) {
      console.error('Password change error:', error);
      const message = error.response?.data?.message || 'Failed to change password';
      toast.error(message);
      setSnackbar({
        open: true,
        message: message,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle language change
  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
    toast.success(`Language changed to ${event.target.value === 'en' ? 'English' : 'Arabic'}`);
  };

  // Get initials
  const getInitials = () => {
    const name = displayName || 'Admin User';
    return name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  // Languages
  const languages = [
    { value: 'en', label: 'English' },
    { value: 'ar', label: 'العربية' },
    { value: 'so', label: 'Soomaali' },
    { value: 'fr', label: 'Français' },
  ];

  return (
    <Box>
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, appearance, and system preferences"
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Profile Section */}
        <GlassCard hover={false} sx={{ p: 3.5 }}>
          <Typography variant="h6" sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonRoundedIcon sx={{ color: 'var(--indigo-400)' }} />
            User Profile
          </Typography>
          
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
            <Avatar 
              sx={{ 
                width: 72, 
                height: 72, 
                background: 'var(--grad-primary)', 
                fontSize: '1.5rem', 
                fontWeight: 700,
                boxShadow: '0 8px 24px rgba(91,95,239,0.4)'
              }}
            >
              {getInitials()}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{displayName}</Typography>
              <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>{email}</Typography>
              <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                Role: {user?.role || user?.Role || 'Admin'}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 3, borderColor: 'var(--glass-border)' }} />

          <Stack spacing={2.5}>
            <TextField
              label="Display Name"
              fullWidth
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (profileErrors.displayName) {
                  setProfileErrors({ ...profileErrors, displayName: undefined });
                }
              }}
              error={Boolean(profileErrors.displayName)}
              helperText={profileErrors.displayName}
              size="medium"
            />

            <TextField
              label="Email Address"
              fullWidth
              value={email}
              disabled
              size="medium"
              InputProps={{
                startAdornment: (
                  <EmailRoundedIcon sx={{ color: 'var(--text-muted)', mr: 1 }} />
                ),
              }}
            />

            <Button
              variant="contained"
              startIcon={<SaveRoundedIcon />}
              onClick={handleSaveProfile}
              disabled={loading}
              sx={{
                background: 'var(--grad-primary)',
                boxShadow: 'var(--shadow-glow-indigo)',
                py: 1.2,
                '&:hover': {
                  boxShadow: 'var(--shadow-glow-indigo)',
                  transform: 'translateY(-2px)',
                },
                transition: 'transform 0.2s',
                alignSelf: 'flex-start',
              }}
            >
              {loading ? 'Saving...' : 'Save Profile'}
            </Button>
          </Stack>
        </GlassCard>

        {/* Password Section */}
        <GlassCard hover={false} sx={{ p: 3.5 }}>
          <Typography variant="h6" sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <LockRoundedIcon sx={{ color: 'var(--warning)' }} />
            Change Password
          </Typography>

          <Stack spacing={2.5}>
            <TextField
              label="Current Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (passwordErrors.currentPassword) {
                  setPasswordErrors({ ...passwordErrors, currentPassword: undefined });
                }
              }}
              error={Boolean(passwordErrors.currentPassword)}
              helperText={passwordErrors.currentPassword}
              size="medium"
            />

            <TextField
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordErrors.newPassword) {
                  setPasswordErrors({ ...passwordErrors, newPassword: undefined });
                }
              }}
              error={Boolean(passwordErrors.newPassword)}
              helperText={passwordErrors.newPassword}
              size="medium"
            />

            <TextField
              label="Confirm New Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors({ ...passwordErrors, confirmPassword: undefined });
                }
              }}
              error={Boolean(passwordErrors.confirmPassword)}
              helperText={passwordErrors.confirmPassword}
              size="medium"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={showPassword}
                  onChange={() => setShowPassword(!showPassword)}
                  size="small"
                />
              }
              label="Show passwords"
            />

            <Button
              variant="contained"
              startIcon={<SecurityRoundedIcon />}
              onClick={handleChangePassword}
              disabled={loading}
              sx={{
                background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                boxShadow: '0 8px 32px rgba(251,191,36,0.35)',
                py: 1.2,
                '&:hover': {
                  boxShadow: '0 8px 32px rgba(251,191,36,0.5)',
                  transform: 'translateY(-2px)',
                },
                transition: 'transform 0.2s',
                alignSelf: 'flex-start',
              }}
            >
              {loading ? 'Changing...' : 'Change Password'}
            </Button>
          </Stack>
        </GlassCard>

        {/* Appearance Section */}
        <GlassCard hover={false} sx={{ p: 3.5 }}>
          <Typography variant="h6" sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <DarkModeRoundedIcon sx={{ color: 'var(--indigo-400)' }} />
            Appearance
          </Typography>

          <Stack spacing={3}>
            {/* Dark Mode Toggle */}
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" spacing={1.5} alignItems="center">
                {mode === 'dark' ? (
                  <DarkModeRoundedIcon sx={{ color: 'var(--indigo-400)' }} />
                ) : (
                  <LightModeRoundedIcon sx={{ color: 'var(--warning)' }} />
                )}
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                    {mode === 'dark' ? 'Currently enabled' : 'Currently disabled'}
                  </Typography>
                </Box>
              </Stack>
              <Switch 
                checked={mode === 'dark'} 
                onChange={toggleMode}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: 'var(--indigo-400)',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: 'var(--indigo-400)',
                  },
                }}
              />
            </Stack>

            <Divider sx={{ borderColor: 'var(--glass-border)' }} />
          </Stack>
        </GlassCard>

        {/* System Information */}
        <GlassCard hover={false} sx={{ p: 3.5 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
            <InfoRoundedIcon sx={{ color: 'var(--text-muted)' }} />
            <Typography variant="h6">System Information</Typography>
          </Stack>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
            {[
              { label: 'Frontend', value: 'React 19 + Vite' },
              { label: 'UI Library', value: 'Material UI v6' },
              { label: 'Backend API', value: 'ASP.NET Core' },
              { label: 'Database', value: 'SQL Server' },
              { label: 'Auth', value: 'JWT Bearer' },
              { label: 'Version', value: 'v1.0.0' },
              { label: 'Status', value: '✅ Online' },
              { label: 'User', value: user?.username || user?.UserName || 'Admin' },
            ].map((info) => (
              <Box 
                key={info.label} 
                sx={{ 
                  p: 2, 
                  borderRadius: 'var(--radius-md)', 
                  background: 'var(--glass-bg-light)', 
                  border: '1px solid var(--glass-border)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: 'var(--indigo-400)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                  {info.label}
                </Typography>
                <Typography variant="body2" className="data-mono" sx={{ fontWeight: 600, mt: 0.3 }}>
                  {info.value}
                </Typography>
              </Box>
            ))}
          </Box>

          <Divider sx={{ my: 2.5, borderColor: 'var(--glass-border)' }} />

          <Button
            variant="outlined"
            color="error"
            fullWidth
            onClick={logout}
            sx={{
              borderColor: 'var(--danger)',
              color: 'var(--danger)',
              '&:hover': {
                background: 'rgba(248,113,113,0.1)',
                borderColor: 'var(--danger)',
              },
            }}
          >
            Logout
          </Button>
        </GlassCard>
      </Box>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ 
            borderRadius: 'var(--radius-md)',
            background: 'var(--glass-bg)',
            backdropFilter: 'var(--glass-blur)',
            border: '1px solid var(--glass-border)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SettingsPage;