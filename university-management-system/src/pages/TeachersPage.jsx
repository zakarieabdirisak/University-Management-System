// src/pages/TeachersPage.jsx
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
} from '@mui/material';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';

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

const TeachersPage = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterRank, setFilterRank] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    rank: '',
    departmentID: '',
    hireDate: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState({});

  // Load teachers
  const loadTeachers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/Teacher');
      setTeachers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(error.message || 'Failed to load teachers');
      console.error('Load teachers error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load departments
  const loadDepartments = async () => {
    try {
      const response = await api.get('/Departments');
      setDepartments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Load departments error:', error);
    }
  };

  // Search teachers
  const searchTeachers = async (query) => {
    if (!query.trim()) {
      await loadTeachers();
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.get(`/Teacher/search?name=${encodeURIComponent(query)}`);
      setTeachers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error('Search failed');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
    loadDepartments();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPage(0);
    
    const timer = setTimeout(() => {
      if (value.trim()) {
        searchTeachers(value);
      } else {
        loadTeachers();
      }
    }, 500);
    
    return () => clearTimeout(timer);
  };

  const handleEdit = (teacher) => {
    const id = teacher.teacherID || teacher.id;
    setEditingId(id);
    setFormData({
      firstName: teacher.firstName || teacher.FirstName || '',
      lastName: teacher.lastName || teacher.LastName || '',
      email: teacher.email || teacher.Email || '',
      phone: teacher.phone || teacher.Phone || '',
      rank: teacher.rank || teacher.Rank || '',
      departmentID: teacher.departmentID || teacher.DepartmentID || '',
      hireDate: teacher.hireDate || teacher.HireDate || new Date().toISOString().split('T')[0],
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
      rank: '',
      departmentID: '',
      hireDate: new Date().toISOString().split('T')[0],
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
    if (!formData.rank) newErrors.rank = 'Rank is required';
    if (!formData.departmentID) newErrors.departmentID = 'Department is required';
    if (!formData.hireDate) newErrors.hireDate = 'Hire date is required';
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
        rank: formData.rank,
        departmentID: parseInt(formData.departmentID),
        hireDate: formData.hireDate,
      };

      if (editingId) {
        await api.put(`/Teacher/${editingId}`, payload);
        toast.success('Teacher updated successfully');
      } else {
        await api.post('/Teacher', payload);
        toast.success('Teacher created successfully');
      }
      
      handleCancel();
      loadTeachers();
    } catch (error) {
      const message = error.response?.data || error.message || 'Failed to save teacher';
      toast.error(message);
      console.error('Save error:', error);
    }
  };

  const handleDelete = async (teacher) => {
    const id = teacher.teacherID || teacher.id;
    const firstName = teacher.firstName || teacher.FirstName || '';
    const lastName = teacher.lastName || teacher.LastName || '';
    const name = `${firstName} ${lastName}`.trim() || 'this teacher';
    
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await api.delete(`/Teacher/${id}`);
        toast.success('Teacher deleted successfully');
        loadTeachers();
      } catch (error) {
        const message = error.response?.data?.error || error.message || 'Failed to delete teacher';
        toast.error(message);
        console.error('Delete error:', error);
      }
    }
  };

  // Filter teachers by rank and department (client-side)
  const filteredTeachers = teachers.filter((teacher) => {
    const rank = teacher.rank || teacher.Rank || '';
    const deptId = teacher.departmentID || teacher.DepartmentID || '';
    
    const matchesRank = filterRank === 'all' || rank === filterRank;
    const matchesDepartment = filterDepartment === 'all' || deptId === parseInt(filterDepartment);
    
    return matchesRank && matchesDepartment;
  });

  // Pagination
  const paginatedTeachers = filteredTeachers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getRankColor = (rank) => {
    const r = (rank || '').toLowerCase();
    if (r === 'professor') return 'primary';
    if (r === 'associate professor') return 'info';
    if (r === 'assistant professor') return 'success';
    if (r === 'lecturer') return 'warning';
    return 'default';
  };

  const getInitials = (teacher) => {
    const first = teacher.firstName || teacher.FirstName || '';
    const last = teacher.lastName || teacher.LastName || '';
    return `${first[0] || ''}${last[0] || ''}`.toUpperCase() || '?';
  };

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => (d.departmentID || d.id) === deptId);
    return dept?.departmentName || dept?.DepartmentName || 'Unknown';
  };

  const formatDate = (date) => {
    if (!date) return '—';
    try {
      return new Date(date).toLocaleDateString();
    } catch {
      return date;
    }
  };

  const rankOptions = ['Lecturer', 'Assistant Professor', 'Associate Professor', 'Professor'];
  const avatarColors = ['#22d3ee', '#06b6d4', '#0891b2', '#0e7490', '#155e75', '#164e63'];

  return (
    <Box>
      <PageHeader
        title="Teachers"
        subtitle="Manage faculty records by department and rank"
        action={
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleAdd}
            disabled={isAdding}
            sx={{
              background: 'linear-gradient(135deg, #22d3ee, #0891b2)',
              boxShadow: '0 8px 32px rgba(34,211,238,0.35)',
              '&:hover': {
                boxShadow: '0 8px 32px rgba(34,211,238,0.5)',
                transform: 'translateY(-2px)',
              },
              transition: 'transform 0.2s',
            }}
          >
            Add Teacher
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
            placeholder="Search teachers by name, email, rank..."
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
                    loadTeachers();
                  }}>
                    <RefreshIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1, minWidth: 200 }}
            size="small"
          />

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Rank</InputLabel>
            <Select
              value={filterRank}
              onChange={(e) => setFilterRank(e.target.value)}
              label="Rank"
            >
              <MenuItem value="all">All Ranks</MenuItem>
              {rankOptions.map((r) => (
                <MenuItem key={r} value={r}>{r}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Department</InputLabel>
            <Select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              label="Department"
            >
              <MenuItem value="all">All Departments</MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.departmentID || dept.id} value={dept.departmentID || dept.id}>
                  {dept.departmentName || dept.DepartmentName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadTeachers}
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
              border: '2px solid #22d3ee',
              borderRadius: '12px',
            }}
          >
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {editingId ? 'Edit Teacher' : 'Add New Teacher'}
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

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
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
                  <TextField
                    label="Phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    fullWidth
                    size="small"
                    placeholder="+252 61 234 5678"
                  />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <FormControl fullWidth size="small" error={Boolean(errors.departmentID)}>
                    <InputLabel>Department</InputLabel>
                    <Select
                      value={formData.departmentID}
                      onChange={(e) => setFormData({ ...formData, departmentID: e.target.value })}
                      label="Department"
                    >
                      <MenuItem value="">Select Department</MenuItem>
                      {departments.map((dept) => (
                        <MenuItem key={dept.departmentID || dept.id} value={dept.departmentID || dept.id}>
                          {dept.departmentName || dept.DepartmentName}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.departmentID && (
                      <Typography variant="caption" color="error">{errors.departmentID}</Typography>
                    )}
                  </FormControl>

                  <FormControl fullWidth size="small" error={Boolean(errors.rank)}>
                    <InputLabel>Rank</InputLabel>
                    <Select
                      value={formData.rank}
                      onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                      label="Rank"
                    >
                      <MenuItem value="">Select Rank</MenuItem>
                      {rankOptions.map((r) => (
                        <MenuItem key={r} value={r}>{r}</MenuItem>
                      ))}
                    </Select>
                    {errors.rank && (
                      <Typography variant="caption" color="error">{errors.rank}</Typography>
                    )}
                  </FormControl>
                </Stack>

                <TextField
                  label="Hire Date"
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                  error={Boolean(errors.hireDate)}
                  helperText={errors.hireDate}
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />

                <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 1 }}>
                  <Button variant="outlined" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    sx={{
                      background: 'linear-gradient(135deg, #22d3ee, #0891b2)',
                      '&:hover': { boxShadow: '0 8px 32px rgba(34,211,238,0.5)' },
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
              <strong>Total:</strong> {filteredTeachers.length} teachers
            </Typography>
            <Typography variant="body2">
              <strong>Departments:</strong> {new Set(filteredTeachers.map(t => t.departmentID || t.DepartmentID || '')).size}
            </Typography>
          </Stack>
        )}

        {/* Table */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={filteredTeachers.length}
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
                <Table sx={{ minWidth: 750 }}>
                  <TableHead>
                    <TableRow sx={{ background: 'rgba(255,255,255,0.05)' }}>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Teacher</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Contact</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Rank</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Hire Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedTeachers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {searchTerm || filterRank !== 'all' || filterDepartment !== 'all'
                              ? 'No teachers match your filters'
                              : 'No teachers found. Click "Add Teacher" to create one.'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedTeachers.map((teacher, index) => {
                        const id = teacher.teacherID || teacher.id;
                        const isEditing = editingId === id;
                        const firstName = teacher.firstName || teacher.FirstName || '';
                        const lastName = teacher.lastName || teacher.LastName || '';
                        const email = teacher.email || teacher.Email || '';
                        const phone = teacher.phone || teacher.Phone || '';
                        const rank = teacher.rank || teacher.Rank || '';
                        const deptId = teacher.departmentID || teacher.DepartmentID || '';
                        const hireDate = teacher.hireDate || teacher.HireDate || '';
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
                                  {getInitials(teacher)}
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
                              <Typography variant="body2">{getDepartmentName(deptId)}</Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={rank}
                                color={getRankColor(rank)}
                                size="small"
                                sx={{
                                  fontWeight: 500,
                                  minWidth: 70,
                                  textTransform: 'capitalize',
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{formatDate(hireDate)}</Typography>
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
                                        onClick={() => handleEdit(teacher)}
                                        sx={{
                                          color: '#22d3ee',
                                          '&:hover': { background: 'rgba(34,211,238,0.15)' },
                                        }}
                                      >
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleDelete(teacher)}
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
                count={filteredTeachers.length}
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

export default TeachersPage;