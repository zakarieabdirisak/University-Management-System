// src/pages/CoursesPage.jsx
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
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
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

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterSemester, setFilterSemester] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    courseCode: '',
    courseName: '',
    departmentID: '',
    teacherID: '',
    courseMoney: '',
    semester: '',
  });
  const [errors, setErrors] = useState({});

  // Load courses
  const loadCourses = async () => {
    setLoading(true);
    try {
      const response = await api.get('/Courses');
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(error.message || 'Failed to load courses');
      console.error('Load courses error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load teachers
  const loadTeachers = async () => {
    try {
      const response = await api.get('/Teacher');
      setTeachers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Load teachers error:', error);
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

  // Search courses
  const searchCourses = async (query) => {
    if (!query.trim()) {
      await loadCourses();
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.get(`/Courses/search?name=${encodeURIComponent(query)}`);
      setCourses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error('Search failed');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
    loadTeachers();
    loadDepartments();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPage(0);
    
    const timer = setTimeout(() => {
      if (value.trim()) {
        searchCourses(value);
      } else {
        loadCourses();
      }
    }, 500);
    
    return () => clearTimeout(timer);
  };

  const handleEdit = (course) => {
    const id = course.courseID || course.id;
    setEditingId(id);
    setFormData({
      courseCode: course.courseCode || course.CourseCode || '',
      courseName: course.courseName || course.CourseName || '',
      departmentID: course.departmentID || course.DepartmentID || '',
      teacherID: course.teacherID || course.TeacherID || '',
      courseMoney: course.courseMoney || course.CourseMoney || '',
      semester: course.semester || course.Semester || '',
    });
    setIsAdding(false);
    setErrors({});
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      courseCode: '',
      courseName: '',
      departmentID: '',
      teacherID: '',
      courseMoney: '',
      semester: '',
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
    if (!formData.courseCode.trim()) newErrors.courseCode = 'Course code is required';
    if (!formData.courseName.trim()) newErrors.courseName = 'Course name is required';
    if (!formData.departmentID) newErrors.departmentID = 'Department is required';
    if (!formData.teacherID) newErrors.teacherID = 'Teacher is required';
    if (!formData.courseMoney) newErrors.courseMoney = 'Course fee is required';
    else if (isNaN(formData.courseMoney) || parseFloat(formData.courseMoney) < 0) {
      newErrors.courseMoney = 'Please enter a valid amount';
    }
    if (!formData.semester) newErrors.semester = 'Semester is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      const payload = {
        courseCode: formData.courseCode,
        courseName: formData.courseName,
        departmentID: parseInt(formData.departmentID),
        teacherID: parseInt(formData.teacherID),
        courseMoney: parseFloat(formData.courseMoney),
        semester: formData.semester,
      };

      if (editingId) {
        await api.put(`/Courses/${editingId}`, payload);
        toast.success('Course updated successfully');
      } else {
        await api.post('/Courses', payload);
        toast.success('Course created successfully');
      }
      
      handleCancel();
      loadCourses();
    } catch (error) {
      const message = error.response?.data || error.message || 'Failed to save course';
      toast.error(message);
      console.error('Save error:', error);
    }
  };

  const handleDelete = async (course) => {
    const id = course.courseID || course.id;
    const name = course.courseName || course.CourseName || 'this course';
    
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await api.delete(`/Courses/${id}`);
        toast.success('Course deleted successfully');
        loadCourses();
      } catch (error) {
        const message = error.response?.data?.error || error.message || 'Failed to delete course';
        toast.error(message);
        console.error('Delete error:', error);
      }
    }
  };

  // Filter courses by semester (client-side)
  const filteredCourses = courses.filter((course) => {
    const semester = course.semester || course.Semester || '';
    const matchesSemester = filterSemester === 'all' || semester === filterSemester;
    return matchesSemester;
  });

  // Pagination
  const paginatedCourses = filteredCourses.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getSemesterColor = (semester) => {
    const s = (semester || '').toLowerCase();
    if (s.includes('fall')) return 'primary';
    if (s.includes('spring')) return 'success';
    if (s.includes('summer')) return 'warning';
    return 'default';
  };

  const getInitials = (course) => {
    const name = course.courseName || course.CourseName || '';
    const code = course.courseCode || course.CourseCode || '';
    return code.substring(0, 2).toUpperCase() || name.substring(0, 2).toUpperCase() || 'CO';
  };

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find(t => (t.teacherID || t.id) === teacherId);
    if (teacher) {
      const firstName = teacher.firstName || teacher.FirstName || '';
      const lastName = teacher.lastName || teacher.LastName || '';
      return `${firstName} ${lastName}`.trim() || 'Unknown';
    }
    return 'Unknown';
  };

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => (d.departmentID || d.id) === deptId);
    return dept?.departmentName || dept?.DepartmentName || 'Unknown';
  };

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '—';
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  const semesterOptions = ['Fall', 'Spring', 'Summer', 'Winter'];

  return (
    <Box>
      <PageHeader
        title="Courses"
        subtitle="Manage course offerings, instructors, and tuition"
        action={
          <Button
            variant="contained"
            startIcon={<LibraryAddIcon />}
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
            Add Course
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
            placeholder="Search courses by name, code, semester..."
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
                    loadCourses();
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
            <InputLabel>Semester</InputLabel>
            <Select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              label="Semester"
            >
              <MenuItem value="all">All Semesters</MenuItem>
              {semesterOptions.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadCourses}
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
              border: '2px solid #fbbf24',
              borderRadius: '12px',
            }}
          >
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {editingId ? 'Edit Course' : 'Add New Course'}
                </Typography>
                <IconButton onClick={handleCancel} size="small">
                  <CloseIcon />
                </IconButton>
              </Stack>
              <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="Course Code"
                    value={formData.courseCode}
                    onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                    error={Boolean(errors.courseCode)}
                    helperText={errors.courseCode}
                    fullWidth
                    size="small"
                    placeholder="CS101"
                  />
                  <TextField
                    label="Course Name"
                    value={formData.courseName}
                    onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                    error={Boolean(errors.courseName)}
                    helperText={errors.courseName}
                    fullWidth
                    size="small"
                    placeholder="Introduction to Programming"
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

                  <FormControl fullWidth size="small" error={Boolean(errors.teacherID)}>
                    <InputLabel>Teacher</InputLabel>
                    <Select
                      value={formData.teacherID}
                      onChange={(e) => setFormData({ ...formData, teacherID: e.target.value })}
                      label="Teacher"
                    >
                      <MenuItem value="">Select Teacher</MenuItem>
                      {teachers.map((teacher) => (
                        <MenuItem key={teacher.teacherID || teacher.id} value={teacher.teacherID || teacher.id}>
                          {teacher.firstName || teacher.FirstName} {teacher.lastName || teacher.LastName}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.teacherID && (
                      <Typography variant="caption" color="error">{errors.teacherID}</Typography>
                    )}
                  </FormControl>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="Course Fee"
                    type="number"
                    value={formData.courseMoney}
                    onChange={(e) => setFormData({ ...formData, courseMoney: e.target.value })}
                    error={Boolean(errors.courseMoney)}
                    helperText={errors.courseMoney}
                    fullWidth
                    size="small"
                    placeholder="500.00"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                  />

                  <FormControl fullWidth size="small" error={Boolean(errors.semester)}>
                    <InputLabel>Semester</InputLabel>
                    <Select
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                      label="Semester"
                    >
                      <MenuItem value="">Select Semester</MenuItem>
                      {semesterOptions.map((s) => (
                        <MenuItem key={s} value={s}>{s}</MenuItem>
                      ))}
                    </Select>
                    {errors.semester && (
                      <Typography variant="caption" color="error">{errors.semester}</Typography>
                    )}
                  </FormControl>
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
                      background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                      '&:hover': { boxShadow: '0 8px 32px rgba(251,191,36,0.5)' },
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
              <strong>Total:</strong> {filteredCourses.length} courses
            </Typography>
            <Typography variant="body2">
              <strong>Semesters:</strong> {new Set(filteredCourses.map(c => c.semester || c.Semester || '')).size}
            </Typography>
          </Stack>
        )}

        {/* Table */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={filteredCourses.length}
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
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Course</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Teacher</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Fee</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Semester</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)' }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedCourses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {searchTerm || filterSemester !== 'all'
                              ? 'No courses match your filters'
                              : 'No courses found. Click "Add Course" to create one.'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedCourses.map((course, index) => {
                        const id = course.courseID || course.id;
                        const isEditing = editingId === id;
                        const name = course.courseName || course.CourseName || '';
                        const code = course.courseCode || course.CourseCode || '';
                        const deptId = course.departmentID || course.DepartmentID || '';
                        const teacherId = course.teacherID || course.TeacherID || '';
                        const fee = course.courseMoney || course.CourseMoney || 0;
                        const semester = course.semester || course.Semester || '';
                        const avatarColors = ['#fbbf24', '#f59e0b', '#d97706', '#fcd34d'];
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
                                  <MenuBookIcon sx={{ fontSize: 20 }} />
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
                              <Typography variant="body2">{getDepartmentName(deptId)}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{getTeacherName(teacherId)}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {formatCurrency(fee)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={semester}
                                color={getSemesterColor(semester)}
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
                                        onClick={() => handleEdit(course)}
                                        sx={{
                                          color: '#fbbf24',
                                          '&:hover': { background: 'rgba(251,191,36,0.15)' },
                                        }}
                                      >
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleDelete(course)}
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
                count={filteredCourses.length}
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

export default CoursesPage;