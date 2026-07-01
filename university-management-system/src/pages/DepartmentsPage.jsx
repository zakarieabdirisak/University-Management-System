// src/pages/DepartmentsPage.jsx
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
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import BusinessIcon from '@mui/icons-material/Business';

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

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    departmentName: '',
    departmentCode: '',
    phone: '',
    email: '',
  });
  const [errors, setErrors] = useState({});

  // Load departments
  const loadDepartments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/Departments');
      setDepartments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(error.message || 'Failed to load departments');
      console.error('Load departments error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Search departments
  const searchDepartments = async (query) => {
    if (!query.trim()) {
      await loadDepartments();
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.get(`/Departments/search?name=${encodeURIComponent(query)}`);
      setDepartments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error('Search failed');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPage(0);
    
    const timer = setTimeout(() => {
      if (value.trim()) {
        searchDepartments(value);
      } else {
        loadDepartments();
      }
    }, 500);
    
    return () => clearTimeout(timer);
  };

  const handleEdit = (dept) => {
    const id = dept.departmentID || dept.id;
    setEditingId(id);
    setFormData({
      departmentName: dept.departmentName || dept.DepartmentName || '',
      departmentCode: dept.departmentCode || dept.DepartmentCode || '',
      phone: dept.phone || dept.Phone || '',
      email: dept.email || dept.Email || '',
    });
    setIsAdding(false);
    setErrors({});
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      departmentName: '',
      departmentCode: '',
      phone: '',
      email: '',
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
    if (!formData.departmentName.trim()) newErrors.departmentName = 'Department name is required';
    if (!formData.departmentCode.trim()) newErrors.departmentCode = 'Department code is required';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      const payload = {
        departmentName: formData.departmentName,
        departmentCode: formData.departmentCode,
        phone: formData.phone || null,
        email: formData.email || null,
      };

      if (editingId) {
        await api.put(`/Departments/${editingId}`, payload);
        toast.success('Department updated successfully');
      } else {
        await api.post('/Departments', payload);
        toast.success('Department created successfully');
      }
      
      handleCancel();
      loadDepartments();
    } catch (error) {
      const message = error.response?.data || error.message || 'Failed to save department';
      toast.error(message);
      console.error('Save error:', error);
    }
  };

  const handleDelete = async (dept) => {
    const id = dept.departmentID || dept.id;
    const name = dept.departmentName || dept.DepartmentName || 'this department';
    
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await api.delete(`/Departments/${id}`);
        toast.success('Department deleted successfully');
        loadDepartments();
      } catch (error) {
        const message = error.response?.data?.error || error.message || 'Failed to delete department';
        toast.error(message);
        console.error('Delete error:', error);
      }
    }
  };

  // Pagination
  const paginatedDepartments = departments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getInitials = (dept) => {
    const name = dept.departmentName || dept.DepartmentName || '';
    const code = dept.departmentCode || dept.DepartmentCode || '';
    return code.substring(0, 2).toUpperCase() || name.substring(0, 2).toUpperCase() || 'DP';
  };

  const avatarColors = ['#34d399', '#22d3ee', '#fbbf24', '#a78bfa', '#f87171', '#60a5fa', '#f472b6', '#fb923c'];

  return (
    <Box>
      <PageHeader
        title="Departments"
        subtitle="Organize the institution by department"
        action={
          <Button
            variant="contained"
            startIcon={<AccountBalanceIcon />}
            onClick={handleAdd}
            disabled={isAdding}
            sx={{
              background: 'linear-gradient(135deg, #34d399, #22d3ee)',
              boxShadow: '0 8px 32px rgba(52,211,153,0.35)',
              '&:hover': {
                boxShadow: '0 8px 32px rgba(52,211,153,0.5)',
                transform: 'translateY(-2px)',
              },
              transition: 'transform 0.2s',
            }}
          >
            Add Department
          </Button>
        }
      />

      <GlassCard hover={false} sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Search */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mb: 3 }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <TextField
            placeholder="Search departments by name, code, email..."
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
                    loadDepartments();
                  }}>
                    <RefreshIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1, minWidth: 200 }}
            size="small"
          />

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadDepartments}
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
              border: '2px solid #34d399',
              borderRadius: '12px',
            }}
          >
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {editingId ? 'Edit Department' : 'Add New Department'}
                </Typography>
                <IconButton onClick={handleCancel} size="small">
                  <CloseIcon />
                </IconButton>
              </Stack>
              <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="Department Name"
                    value={formData.departmentName}
                    onChange={(e) => setFormData({ ...formData, departmentName: e.target.value })}
                    error={Boolean(errors.departmentName)}
                    helperText={errors.departmentName}
                    fullWidth
                    size="small"
                    placeholder="Computer Science"
                  />
                  <TextField
                    label="Department Code"
                    value={formData.departmentCode}
                    onChange={(e) => setFormData({ ...formData, departmentCode: e.target.value })}
                    error={Boolean(errors.departmentCode)}
                    helperText={errors.departmentCode}
                    fullWidth
                    size="small"
                    placeholder="CS"
                  />
                </Stack>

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
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    error={Boolean(errors.email)}
                    helperText={errors.email}
                    fullWidth
                    size="small"
                    placeholder="cs@university.edu"
                  />
                </Stack>

                <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 1 }}>
                  <Button variant="outlined" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    sx={{
                      background: 'linear-gradient(135deg, #34d399, #22d3ee)',
                      '&:hover': { boxShadow: '0 8px 32px rgba(52,211,153,0.5)' },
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
              <strong>Total:</strong> {departments.length} departments
            </Typography>
            <Typography variant="body2">
              <strong>Showing:</strong> {paginatedDepartments.length > 0 ? page * rowsPerPage + 1 : 0} - {Math.min((page + 1) * rowsPerPage, departments.length)} of {departments.length}
            </Typography>
          </Stack>
        )}

        {/* Table */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={departments.length}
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
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Phone</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedDepartments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {searchTerm
                              ? 'No departments match your search'
                              : 'No departments found. Click "Add Department" to create one.'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedDepartments.map((dept, index) => {
                        const id = dept.departmentID || dept.id;
                        const isEditing = editingId === id;
                        const name = dept.departmentName || dept.DepartmentName || '';
                        const code = dept.departmentCode || dept.DepartmentCode || '';
                        const phone = dept.phone || dept.Phone || '';
                        const email = dept.email || dept.Email || '';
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
                                  <BusinessIcon sx={{ fontSize: 20 }} />
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {name}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                    {code}
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{phone || '—'}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{email || '—'}</Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label="Active"
                                color="success"
                                size="small"
                                sx={{
                                  fontWeight: 500,
                                  minWidth: 70,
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
                                        onClick={() => handleEdit(dept)}
                                        sx={{
                                          color: '#34d399',
                                          '&:hover': { background: 'rgba(52,211,153,0.15)' },
                                        }}
                                      >
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleDelete(dept)}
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
                count={departments.length}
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

export default DepartmentsPage;