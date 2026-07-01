// src/pages/EnrollmentsPage.jsx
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
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PersonIcon from '@mui/icons-material/Person';
import MenuBookIcon from '@mui/icons-material/MenuBook';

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

const EnrollmentsPage = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    studentID: '',
    courseID: '',
    enrollmentStatus: 'Active',
  });
  const [errors, setErrors] = useState({});

  // Load enrollments
  const loadEnrollments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/Enrollments');
      setEnrollments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(error.message || 'Failed to load enrollments');
      console.error('Load enrollments error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load students
  const loadStudents = async () => {
    try {
      const response = await api.get('/Student');
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Load students error:', error);
    }
  };

  // Load courses
  const loadCourses = async () => {
    try {
      const response = await api.get('/Courses');
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Load courses error:', error);
    }
  };

  // Search enrollments
  const searchEnrollments = async (query) => {
    if (!query.trim()) {
      await loadEnrollments();
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.get(`/Enrollments/search?name=${encodeURIComponent(query)}`);
      setEnrollments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error('Search failed');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollments();
    loadStudents();
    loadCourses();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPage(0);
    
    const timer = setTimeout(() => {
      if (value.trim()) {
        searchEnrollments(value);
      } else {
        loadEnrollments();
      }
    }, 500);
    
    return () => clearTimeout(timer);
  };

  const handleEdit = (enrollment) => {
    const id = enrollment.enrollmentID || enrollment.id;
    setEditingId(id);
    setFormData({
      studentID: enrollment.studentID || enrollment.StudentID || '',
      courseID: enrollment.courseID || enrollment.CourseID || '',
      enrollmentStatus: enrollment.enrollmentStatus || enrollment.EnrollmentStatus || 'Active',
    });
    setIsAdding(false);
    setErrors({});
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      studentID: '',
      courseID: '',
      enrollmentStatus: 'Active',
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
    if (!formData.studentID) newErrors.studentID = 'Student is required';
    if (!formData.courseID) newErrors.courseID = 'Course is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      const payload = {
        studentID: parseInt(formData.studentID),
        courseID: parseInt(formData.courseID),
        enrollmentStatus: formData.enrollmentStatus,
      };

      if (editingId) {
        await api.put(`/Enrollments/${editingId}`, payload);
        toast.success('Enrollment updated successfully');
      } else {
        await api.post('/Enrollments', payload);
        toast.success('Enrollment created successfully');
      }
      
      handleCancel();
      loadEnrollments();
    } catch (error) {
      const message = error.response?.data || error.message || 'Failed to save enrollment';
      toast.error(message);
      console.error('Save error:', error);
    }
  };

  const handleDelete = async (enrollment) => {
    const id = enrollment.enrollmentID || enrollment.id;
    const studentName = getStudentName(enrollment.studentID || enrollment.StudentID);
    const courseName = getCourseName(enrollment.courseID || enrollment.CourseID);
    
    if (window.confirm(`Are you sure you want to delete enrollment for "${studentName}" in "${courseName}"?`)) {
      try {
        await api.delete(`/Enrollments/${id}`);
        toast.success('Enrollment deleted successfully');
        loadEnrollments();
      } catch (error) {
        const message = error.response?.data?.error || error.message || 'Failed to delete enrollment';
        toast.error(message);
        console.error('Delete error:', error);
      }
    }
  };

  // Filter enrollments by status (client-side)
  const filteredEnrollments = enrollments.filter((enrollment) => {
    const status = enrollment.enrollmentStatus || enrollment.EnrollmentStatus || 'Active';
    const matchesStatus = filterStatus === 'all' || status === filterStatus;
    return matchesStatus;
  });

  // Pagination
  const paginatedEnrollments = filteredEnrollments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getStatusColor = (status) => {
    const s = (status || 'Active').toLowerCase();
    if (s === 'active') return 'success';
    if (s === 'completed') return 'info';
    if (s === 'pending') return 'warning';
    if (s === 'failed') return 'error';
    return 'default';
  };

  const getStudentName = (studentId) => {
    const student = students.find(s => (s.studentID || s.id) === studentId);
    if (student) {
      const firstName = student.firstName || student.FirstName || '';
      const lastName = student.lastName || student.LastName || '';
      return `${firstName} ${lastName}`.trim() || 'Unknown';
    }
    return 'Unknown Student';
  };

  const getCourseName = (courseId) => {
    const course = courses.find(c => (c.courseID || c.id) === courseId);
    if (course) {
      return course.courseName || course.CourseName || 'Unknown Course';
    }
    return 'Unknown Course';
  };

  const getCourseCode = (courseId) => {
    const course = courses.find(c => (c.courseID || c.id) === courseId);
    if (course) {
      return course.courseCode || course.CourseCode || '';
    }
    return '';
  };

  const formatDate = (date) => {
    if (!date) return '—';
    try {
      return new Date(date).toLocaleDateString();
    } catch {
      return date;
    }
  };

  const statusOptions = ['Active', 'Completed', 'Pending', 'Failed'];
  const avatarColors = ['#f87171', '#fb923c', '#fbbf24', '#34d399', '#22d3ee', '#60a5fa', '#a78bfa', '#f472b6'];

  return (
    <Box>
      <PageHeader
        title="Enrollments"
        subtitle="Track student-course enrollment status"
        action={
          <Button
            variant="contained"
            startIcon={<AssignmentTurnedInIcon />}
            onClick={handleAdd}
            disabled={isAdding}
            sx={{
              background: 'linear-gradient(135deg, #f87171, #fb923c)',
              boxShadow: '0 8px 32px rgba(248,113,113,0.35)',
              '&:hover': {
                boxShadow: '0 8px 32px rgba(248,113,113,0.5)',
                transform: 'translateY(-2px)',
              },
              transition: 'transform 0.2s',
            }}
          >
            Add Enrollment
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
            placeholder="Search enrollments by student name, course..."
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
                    loadEnrollments();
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
            onClick={loadEnrollments}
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
              border: '2px solid #f87171',
              borderRadius: '12px',
            }}
          >
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {editingId ? 'Edit Enrollment' : 'Add New Enrollment'}
                </Typography>
                <IconButton onClick={handleCancel} size="small">
                  <CloseIcon />
                </IconButton>
              </Stack>
              <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <FormControl fullWidth size="small" error={Boolean(errors.studentID)}>
                    <InputLabel>Student</InputLabel>
                    <Select
                      value={formData.studentID}
                      onChange={(e) => setFormData({ ...formData, studentID: e.target.value })}
                      label="Student"
                    >
                      <MenuItem value="">Select Student</MenuItem>
                      {students.map((student) => (
                        <MenuItem key={student.studentID || student.id} value={student.studentID || student.id}>
                          {student.firstName || student.FirstName} {student.lastName || student.LastName}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.studentID && (
                      <Typography variant="caption" color="error">{errors.studentID}</Typography>
                    )}
                  </FormControl>

                  <FormControl fullWidth size="small" error={Boolean(errors.courseID)}>
                    <InputLabel>Course</InputLabel>
                    <Select
                      value={formData.courseID}
                      onChange={(e) => setFormData({ ...formData, courseID: e.target.value })}
                      label="Course"
                    >
                      <MenuItem value="">Select Course</MenuItem>
                      {courses.map((course) => (
                        <MenuItem key={course.courseID || course.id} value={course.courseID || course.id}>
                          {course.courseName || course.CourseName} ({course.courseCode || course.CourseCode})
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.courseID && (
                      <Typography variant="caption" color="error">{errors.courseID}</Typography>
                    )}
                  </FormControl>
                </Stack>

                <FormControl fullWidth size="small">
                  <InputLabel>Enrollment Status</InputLabel>
                  <Select
                    value={formData.enrollmentStatus}
                    onChange={(e) => setFormData({ ...formData, enrollmentStatus: e.target.value })}
                    label="Enrollment Status"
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
                      background: 'linear-gradient(135deg, #f87171, #fb923c)',
                      '&:hover': { boxShadow: '0 8px 32px rgba(248,113,113,0.5)' },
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
              <strong>Total:</strong> {filteredEnrollments.length} enrollments
            </Typography>
            <Typography variant="body2">
              <strong>Active:</strong> {filteredEnrollments.filter(e => 
                (e.enrollmentStatus || e.EnrollmentStatus || 'Active') === 'Active'
              ).length}
            </Typography>
            <Typography variant="body2">
              <strong>Completed:</strong> {filteredEnrollments.filter(e => 
                (e.enrollmentStatus || e.EnrollmentStatus || '') === 'Completed'
              ).length}
            </Typography>
          </Stack>
        )}

        {/* Table */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={filteredEnrollments.length}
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
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Student</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Course</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Enrollment Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedEnrollments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {searchTerm || filterStatus !== 'all'
                              ? 'No enrollments match your filters'
                              : 'No enrollments found. Click "Add Enrollment" to create one.'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedEnrollments.map((enrollment, index) => {
                        const id = enrollment.enrollmentID || enrollment.id;
                        const isEditing = editingId === id;
                        const studentId = enrollment.studentID || enrollment.StudentID || '';
                        const courseId = enrollment.courseID || enrollment.CourseID || '';
                        const status = enrollment.enrollmentStatus || enrollment.EnrollmentStatus || 'Active';
                        const date = enrollment.enrollmentDate || enrollment.EnrollmentDate || '';
                        const studentName = getStudentName(studentId);
                        const courseName = getCourseName(courseId);
                        const courseCode = getCourseCode(courseId);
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
                                  <PersonIcon sx={{ fontSize: 20 }} />
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {studentName}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                    ID: {id}
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" alignItems="center" spacing={1}>
                                <MenuBookIcon sx={{ fontSize: 16, color: 'rgba(255,255,255,0.5)' }} />
                                <Box>
                                  <Typography variant="body2">{courseName}</Typography>
                                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                    {courseCode}
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{formatDate(date)}</Typography>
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
                                        onClick={() => handleEdit(enrollment)}
                                        sx={{
                                          color: '#f87171',
                                          '&:hover': { background: 'rgba(248,113,113,0.15)' },
                                        }}
                                      >
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleDelete(enrollment)}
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
                count={filteredEnrollments.length}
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

export default EnrollmentsPage;