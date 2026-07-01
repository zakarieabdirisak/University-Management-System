import { useState, useEffect, useMemo } from 'react';
import { Dialog, Box, InputBase, Stack, Typography, CircularProgress, Chip } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import { useNavigate } from 'react-router-dom';
import studentService from '../../services/studentService';
import teacherService from '../../services/teacherService';
import departmentService from '../../services/departmentService';
import courseService from '../../services/courseService';
import enrollmentService from '../../services/enrollmentService';

const entityConfig = [
  { key: 'students', label: 'Students', icon: <GroupsRoundedIcon />, service: studentService, route: '/dashboard/students', nameFields: ['FirstName', 'LastName', 'Email'] },
  { key: 'teachers', label: 'Teachers', icon: <PersonRoundedIcon />, service: teacherService, route: '/dashboard/teachers', nameFields: ['FirstName', 'LastName', 'Email'] },
  { key: 'departments', label: 'Departments', icon: <AccountBalanceRoundedIcon />, service: departmentService, route: '/dashboard/departments', nameFields: ['DepartmentName', 'DepartmentCode'] },
  { key: 'courses', label: 'Courses', icon: <MenuBookRoundedIcon />, service: courseService, route: '/dashboard/courses', nameFields: ['CourseName', 'CourseCode'] },
  { key: 'enrollments', label: 'Enrollments', icon: <AssignmentTurnedInRoundedIcon />, service: enrollmentService, route: '/dashboard/enrollments', nameFields: ['EnrollmentStatus'] },
];

const GlobalSearch = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [allData, setAllData] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open || Object.keys(allData).length) return;
    setLoading(true);
    Promise.allSettled(entityConfig.map((e) => e.service.getAll())).then((results) => {
      const data = {};
      results.forEach((res, i) => {
        data[entityConfig[i].key] = res.status === 'fulfilled' ? (Array.isArray(res.value) ? res.value : res.value?.items || []) : [];
      });
      setAllData(data);
      setLoading(false);
    });
  }, [open, allData]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const out = [];
    entityConfig.forEach((entity) => {
      const items = allData[entity.key] || [];
      items
        .filter((item) => Object.values(item).some((v) => String(v ?? '').toLowerCase().includes(q)))
        .slice(0, 5)
        .forEach((item) => {
          const display = entity.nameFields.map((f) => item[f]).filter(Boolean).join(' ');
          out.push({ entity, item, display: display || `#${item[Object.keys(item)[0]]}` });
        });
    });
    return out;
  }, [query, allData]);

  const handleSelect = (entity) => {
    navigate(entity.route);
    onClose();
    setQuery('');
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 'var(--radius-lg)', mt: -10 } }}
    >
      <Box sx={{ p: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1, py: 0.5 }}>
          <SearchRoundedIcon sx={{ color: 'var(--text-muted)' }} />
          <InputBase
            autoFocus
            fullWidth
            placeholder="Search students, teachers, courses, departments, enrollments…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ fontSize: '1rem' }}
          />
          {loading && <CircularProgress size={18} />}
        </Stack>
      </Box>

      {query.trim() && (
        <Box sx={{ maxHeight: 360, overflowY: 'auto', borderTop: '1px solid var(--glass-border)' }}>
          {results.length === 0 && !loading ? (
            <Typography variant="body2" sx={{ color: 'var(--text-muted)', textAlign: 'center', py: 4 }}>
              No results for "{query}"
            </Typography>
          ) : (
            results.map((r, i) => (
              <Stack
                key={`${r.entity.key}-${i}`}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => handleSelect(r.entity)}
                sx={{
                  px: 3,
                  py: 1.5,
                  cursor: 'pointer',
                  '&:hover': { background: 'var(--glass-bg-light)' },
                }}
              >
                <Box sx={{ display: 'flex', color: 'var(--indigo-400)', fontSize: 18 }}>{r.entity.icon}</Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.display}</Typography>
                </Box>
                <Chip size="small" label={r.entity.label} sx={{ background: 'var(--glass-bg-light)', fontSize: '0.7rem' }} />
              </Stack>
            ))
          )}
        </Box>
      )}
    </Dialog>
  );
};

export default GlobalSearch;
