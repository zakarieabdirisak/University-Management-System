using Microsoft.AspNetCore.Mvc;
using System.Data;
using UniversityManagementSystem.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EnrollmentsController : ControllerBase
    {
        private readonly EnrollmentsData EnrollmentData = new EnrollmentsData();
        private readonly StudentsData StudentData = new StudentsData();
        private readonly CoursesData CourseData = new CoursesData();

        [HttpGet]
        public IActionResult GetEnrollments()
        {
            try
            {
                var enrollments = EnrollmentData.GetEnrollments();
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public IActionResult GetEnrollment(int id)
        {
            try
            {
                var enrollment = EnrollmentData.GetEnrollmentById(id);
                if (enrollment == null)
                {
                    return NotFound($"Enrollment with ID {id} not found.");
                }
                return Ok(enrollment);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPost]
        public IActionResult CreateEnrollment([FromBody] Enrollments enrollment)
        {
            try
            {
                // Validate StudentID
                if (enrollment.StudentID <= 0)
                {
                    return BadRequest("StudentID must be a positive integer.");
                }

                // Validate CourseID
                if (enrollment.CourseID <= 0)
                {
                    return BadRequest("CourseID must be a positive integer.");
                }

                // Validate student exists
                var student = StudentData.GetStudentById(enrollment.StudentID);
                if (student == null)
                {
                    return BadRequest($"Student with ID {enrollment.StudentID} does not exist.");
                }

                // Validate course exists
                var course = CourseData.GetCourseById(enrollment.CourseID);
                if (course == null)
                {
                    return BadRequest($"Course with ID {enrollment.CourseID} does not exist.");
                }

                // Validate enrollment status
                string[] validStatus = { "Active", "Completed", "Pending", "Failed" };
                bool isValidStatus = false;
                foreach (var status in validStatus)
                {
                    if (enrollment.EnrollmentStatus == status)
                    {
                        isValidStatus = true;
                        break;
                    }
                }
                if (!isValidStatus)
                {
                    return BadRequest($"Invalid enrollment status. Valid status: {string.Join(", ", validStatus)}");
                }

                // Check for duplicate enrollment
                if (EnrollmentData.IsStudentEnrolled(enrollment.StudentID, enrollment.CourseID))
                {
                    return BadRequest($"Student {enrollment.StudentID} is already enrolled in course {enrollment.CourseID}.");
                }

                // INSERT enrollment
                EnrollmentData.InsertEnrollment(enrollment);
                return Ok(new { Message = "Enrollment created successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public IActionResult UpdateEnrollment(int id, [FromBody] Enrollments enrollment)
        {
            try
            {
                enrollment.EnrollmentID = id;

                // Validate enrollment status
                string[] validStatus = { "Active", "Completed", "Pending", "Failed" };
                bool isValidStatus = false;
                foreach (var status in validStatus)
                {
                    if (enrollment.EnrollmentStatus == status)
                    {
                        isValidStatus = true;
                        break;
                    }
                }
                if (!isValidStatus)
                {
                    return BadRequest($"Invalid enrollment status. Valid status: {string.Join(", ", validStatus)}");
                }

                EnrollmentData.UpdateEnrollment(enrollment);
                return Ok(new { Message = $"Enrollment {id} updated successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteEnrollment(int id)
        {
            try
            {
                EnrollmentData.DeleteEnrollment(id);
                return Ok(new { Message = $"Enrollment {id} deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("student/{studentId}")]
        public IActionResult GetEnrollmentsByStudent(int studentId)
        {
            try
            {
                // Validate student exists
                var student = StudentData.GetStudentById(studentId);
                if (student == null)
                {
                    return NotFound($"Student with ID {studentId} not found.");
                }

                var enrollments = EnrollmentData.GetEnrollmentsByStudent(studentId);
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("course/{courseId}")]
        public IActionResult GetEnrollmentsByCourse(int courseId)
        {
            try
            {
                // Validate course exists
                var course = CourseData.GetCourseById(courseId);
                if (course == null)
                {
                    return NotFound($"Course with ID {courseId} not found.");
                }

                var allEnrollments = EnrollmentData.GetEnrollments();
                var filtered = new List<Enrollments>();
                foreach (var e in allEnrollments)
                {
                    if (e.CourseID == courseId)
                    {
                        filtered.Add(e);
                    }
                }

                return Ok(filtered);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("search")]
        public IActionResult SearchEnrollments([FromQuery] string name)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(name))
                {
                    return GetEnrollments();
                }

                var enrollments = EnrollmentData.SearchEnrollments(name);
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }
    }
}
