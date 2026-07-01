// src/pages/StudentsPage.jsx
import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  IconButton,
  Chip,
  Stack,
  InputAdornment,
  Avatar,
  Tooltip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Divider,
  Collapse,
  CircularProgress,
} from '@mui/material';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';

import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../services/api';

// PageHeader Component
const PageHeader = ({ title, subtitle, action }) => (
  <Stack
    direction={{ xs: 'column', sm: 'row' }}
    justifyContent="space-between"
    alignItems={{ xs: 'flex-start', sm: 'center' }}
    spacing={2}
    sx={{ mb: 3 }}
  >
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mt: 0.5 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
    {action && <Box>{action}</Box>}
  </Stack>
);

// GlassCard Component
const GlassCard = ({ children, hover = true, sx = {} }) => (
  <Box
    sx={{
      background: 'var(--glass-bg)',
      backdropFilter: 'var(--glass-blur)',
      border: '1px solid var(--glass-border)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-lg)',
      p: { xs: 2, sm: 3 },
      transition: 'all 0.3s ease',
      '&:hover': hover ? {
        borderColor: 'var(--indigo-400)',
        boxShadow: 'var(--shadow-glow-indigo)',
      } : {},
      ...sx,
    }}
  >
    {children}
  </Box>
);

// Loading Skeleton
const CardSkeleton = ({ count = 3 }) => (
  <Stack spacing={2}>
    {Array.from({ length: count }).map((_, index) => (
      <Box
        key={index}
        sx={{
          p: 2,
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--glass-border)',
          background: 'var(--glass-bg-light)',
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--glass-border)' }} />
          <Box sx={{ flex: 1 }}>
            <Box sx={{ height: 20, width: '60%', background: 'var(--glass-border)', borderRadius: 1, mb: 1 }} />
            <Box sx={{ height: 14, width: '40%', background: 'var(--glass-border)', borderRadius: 1 }} />
          </Box>
          <Box sx={{ height: 30, width: 80, background: 'var(--glass-border)', borderRadius: 2 }} />
        </Stack>
      </Box>
    ))}
  </Stack>
);

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    studentStatus: 'Active',
  });
  const [errors, setErrors] = useState({});

  // Load students from C# API
  const loadStudents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/Student');
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(error.message || 'Failed to load students');
      console.error('Load students error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Search students
  const searchStudents = async (query) => {
    if (!query.trim()) {
      await loadStudents();
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.get(`/Student/search?name=${encodeURIComponent(query)}`);
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error('Search failed');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPage(0);
    
    // Search with debounce
    const timer = setTimeout(() => {
      if (value.trim()) {
        searchStudents(value);
      } else {
        loadStudents();
      }
    }, 500);
    
    return () => clearTimeout(timer);
  };

  const handleEdit = (student) => {
    const id = student.studentID || student.id;
    setEditingId(id);
    setFormData({
      firstName: student.firstName || student.FirstName || '',
      lastName: student.lastName || student.LastName || '',
      email: student.email || student.Email || '',
      phone: student.phone || student.Phone || '',
      dateOfBirth: student.dateOfBirth || student.DateOfBirth || '',
      studentStatus: student.studentStatus || student.StudentStatus || 'Active',
    });
    setIsAdding(false);
    setErrors({});
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      studentStatus: 'Active',
    });
    setErrors({});
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || null,
        dateOfBirth: formData.dateOfBirth || null,
        studentStatus: formData.studentStatus,
      };

      if (editingId) {
        // Update - PUT to C# API
        await api.put(`/Student/${editingId}`, payload);
        toast.success('Student updated successfully');
      } else {
        // Create - POST to C# API
        await api.post('/Student', payload);
        toast.success('Student created successfully');
      }
      
      handleCancel();
      loadStudents();
    } catch (error) {
      const message = error.response?.data || error.message || 'Failed to save student';
      toast.error(message);
      console.error('Save error:', error);
    }
  };

  const handleDelete = async (student) => {
    const id = student.studentID || student.id;
    const firstName = student.firstName || student.FirstName || '';
    const lastName = student.lastName || student.LastName || '';
    const name = `${firstName} ${lastName}`.trim() || 'this student';
    
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await api.delete(`/Student/${id}`);
        toast.success('Student deleted successfully');
        loadStudents();
      } catch (error) {
        const message = error.response?.data?.error || error.message || 'Failed to delete student';
        toast.error(message);
        console.error('Delete error:', error);
      }
    }
  };

  // Filter students by status (client-side)
  const filteredStudents = students.filter((student) => {
    const status = student.studentStatus || student.StudentStatus || 'Active';
    const matchesStatus = filterStatus === 'all' || status === filterStatus;
    return matchesStatus;
  });

  // Pagination
  const paginatedStudents = filteredStudents.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getStatusColor = (status) => {
    const s = (status || 'Active').toLowerCase();
    if (s === 'active') return 'success';
    if (s === 'inactive') return 'error';
    if (s === 'graduated') return 'info';
    if (s === 'suspended') return 'warning';
    return 'default';
  };

  const getInitials = (student) => {
    const first = student.firstName || student.FirstName || '';
    const last = student.lastName || student.LastName || '';
    return `${first[0] || ''}${last[0] || ''}`.toUpperCase() || '?';
  };

  const formatDate = (date) => {
    if (!date) return '—';
    try {
      return new Date(date).toLocaleDateString();
    } catch {
      return date;
    }
  };

  const statusOptions = ['Active', 'Inactive', 'Graduated', 'Suspended'];

  return (
    <Box>
      <PageHeader
        title="Students"
        subtitle="Manage student records and enrollment status"
        action={
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleAdd}
            disabled={isAdding}
            sx={{
              background: 'linear-gradient(135deg, #5b5fef, #8b5cf6)',
              boxShadow: '0 8px 32px rgba(91,95,239,0.35)',
              '&:hover': {
                boxShadow: '0 8px 32px rgba(91,95,239,0.5)',
                transform: 'translateY(-2px)',
              },
              transition: 'transform 0.2s',
            }}
          >
            Add Student
          </Button>
        }
      />

      <GlassCard hover={false} sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Search & Filters */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mb: 3 }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <TextField
            placeholder="Search students by name, email..."
            value={searchTerm}
            onChange={handleSearch}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'var(--text-muted)' }} />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => {
                    setSearchTerm('');
                    loadStudents();
                  }}>
                    <RefreshIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1, minWidth: 200 }}
            size="small"
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              label="Status"
            >
              <MenuItem value="all">All Status</MenuItem>
              {statusOptions.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadStudents}
            sx={{ whiteSpace: 'nowrap' }}
            size="small"
          >
            Refresh
          </Button>
        </Stack>

        {/* Add/Edit Form - Inline */}
        <Collapse in={isAdding || editingId !== null}>
          <Card
            sx={{
              mb: 3,
              background: 'rgba(255,255,255,0.05)',
              border: '2px solid #5b5fef',
              borderRadius: '12px',
            }}
          >
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {editingId ? 'Edit Student' : 'Add New Student'}
                </Typography>
                <IconButton onClick={handleCancel} size="small">
                  <CloseIcon />
                </IconButton>
              </Stack>
              <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="First Name"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    error={Boolean(errors.firstName)}
                    helperText={errors.firstName}
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="Last Name"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    error={Boolean(errors.lastName)}
                    helperText={errors.lastName}
                    fullWidth
                    size="small"
                  />
                </Stack>

                <TextField
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  error={Boolean(errors.email)}
                  helperText={errors.email}
                  fullWidth
                  size="small"
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="Phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    fullWidth
                    size="small"
                    placeholder="+252 61 234 5678"
                  />
                  <TextField
                    label="Date of Birth"
                    type="date"
                    value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString().split('T')[0] : ''}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>

                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={formData.studentStatus}
                    onChange={(e) => setFormData({ ...formData, studentStatus: e.target.value })}
                    label="Status"
                  >
                    {statusOptions.map((status) => (
                      <MenuItem key={status} value={status}>{status}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 1 }}>
                  <Button variant="outlined" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    sx={{
                      background: 'linear-gradient(135deg, #5b5fef, #8b5cf6)',
                      '&:hover': { boxShadow: '0 8px 32px rgba(91,95,239,0.5)' },
                    }}
                  >
                    {editingId ? 'Update' : 'Save'}
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Collapse>

        {/* Loading State */}
        {loading && (
          <Box sx={{ py: 4 }}>
            <CardSkeleton count={5} />
          </Box>
        )}

        {/* Stats */}
        {!loading && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mb: 2, p: 2, borderRadius: 'var(--radius-md)', background: 'var(--glass-bg-light)' }}
          >
            <Typography variant="body2">
              <strong>Total:</strong> {filteredStudents.length} students
            </Typography>
            <Typography variant="body2">
              <strong>Active:</strong> {filteredStudents.filter(s => 
                (s.studentStatus || s.StudentStatus || 'Active') === 'Active'
              ).length}
            </Typography>
          </Stack>
        )}

        {/* Table */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={filteredStudents.length}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <TableContainer
                component={Paper}
                sx={{
                  background: 'transparent',
                  boxShadow: 'none',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  overflowX: 'auto',
                }}
              >
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ background: 'rgba(255,255,255,0.05)' }}>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Student</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Contact</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Date of Birth</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {searchTerm || filterStatus !== 'all'
                              ? 'No students match your filters'
                              : 'No students found. Click "Add Student" to create one.'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedStudents.map((student, index) => {
                        const id = student.studentID || student.id;
                        const isEditing = editingId === id;
                        const firstName = student.firstName || student.FirstName || '';
                        const lastName = student.lastName || student.LastName || '';
                        const email = student.email || student.Email || '';
                        const phone = student.phone || student.Phone || '';
                        const status = student.studentStatus || student.StudentStatus || 'Active';
                        const dob = student.dateOfBirth || student.DateOfBirth || '';
                        const avatarColors = ['#5b5fef', '#22d3ee', '#f87171', '#fbbf24', '#34d399', '#a78bfa'];
                        const avatarColor = avatarColors[index % avatarColors.length];

                        return (
                          <TableRow
                            key={id}
                            component={motion.tr}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.03 }}
                            sx={{
                              '&:hover': {
                                background: 'rgba(255,255,255,0.05)',
                                transition: 'background 0.2s',
                              },
                            }}
                          >
                            <TableCell>
                              <Stack direction="row" alignItems="center" spacing={2}>
                                <Avatar
                                  sx={{
                                    width: 40,
                                    height: 40,
                                    background: avatarColor,
                                    fontSize: '0.85rem',
                                    fontWeight: 700,
                                    boxShadow: `0 4px 12px ${avatarColor}40`,
                                  }}
                                >
                                  {getInitials(student)}
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {firstName} {lastName}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                    ID: {id}
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{email}</Typography>
                              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                {phone || 'No phone'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{formatDate(dob)}</Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={status}
                                color={getStatusColor(status)}
                                size="small"
                                sx={{
                                  fontWeight: 500,
                                  minWidth: 70,
                                  textTransform: 'capitalize',
                                }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                {isEditing ? (
                                  <>
                                    <Tooltip title="Cancel">
                                      <IconButton
                                        size="small"
                                        onClick={handleCancel}
                                        sx={{ color: 'rgba(255,255,255,0.5)' }}
                                      >
                                        <CloseIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Save">
                                      <IconButton
                                        size="small"
                                        onClick={handleSave}
                                        sx={{ color: '#34d399' }}
                                      >
                                        <SaveIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </>
                                ) : (
                                  <>
                                    <Tooltip title="Edit">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleEdit(student)}
                                        sx={{
                                          color: '#5b5fef',
                                          '&:hover': { background: 'rgba(91,95,239,0.15)' },
                                        }}
                                      >
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleDelete(student)}
                                        sx={{
                                          color: '#f87171',
                                          '&:hover': { background: 'rgba(248,113,113,0.15)' },
                                        }}
                                      >
                                        <DeleteIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </>
                                )}
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={filteredStudents.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                sx={{
                  borderBottom: 'none',
                  color: 'rgba(255,255,255,0.7)',
                  '.MuiTablePagination-select': {
                    color: 'rgba(255,255,255,0.9)',
                  },
                  '.MuiTablePagination-selectIcon': {
                    color: 'rgba(255,255,255,0.5)',
                  },
                }}
              />
            </motion.div>
          </AnimatePresence>
        )}
      </GlassCard>
    </Box>
  );
};

export default StudentsPage;