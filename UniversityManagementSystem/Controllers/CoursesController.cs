using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CoursesController : ControllerBase
    {
        private readonly CoursesData courseData = new CoursesData();
        private readonly DepartmentsData deptData = new DepartmentsData();
        private readonly TeacherData facultyData = new TeacherData();

        [HttpGet]
        public IActionResult GetCourses()
        {
            try
            {
                var courses = courseData.GetCourses();
                return Ok(courses);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public IActionResult GetCourse(int id)
        {
            try
            {
                var course = courseData.GetCourseById(id);
                if (course == null)
                {
                    return NotFound($"Course with ID {id} not found.");
                }
                return Ok(course);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPost]
        public IActionResult CreateCourse([FromBody] Course course)
        {
            try
            {
                // Validate required fields
                if (string.IsNullOrWhiteSpace(course.CourseCode))
                {
                    return BadRequest("Course code is required.");
                }

                if (string.IsNullOrWhiteSpace(course.CourseName))
                {
                    return BadRequest("Course name is required.");
                }

                if (string.IsNullOrWhiteSpace(course.Semester))
                {
                    return BadRequest("Semester is required.");
                }

                // Validate department exists
                var dept = deptData.GetDepartmentById(course.DepartmentID);
                if (dept == null)
                {
                    return BadRequest($"Department with ID {course.DepartmentID} does not exist.");
                }

                // Validate Teacher exists
                var faculty = facultyData.GetFacultyById(course.TeacherID);
                if (faculty == null)
                {
                    return BadRequest($"Teacher with ID {course.TeacherID} does not exist.");
                }

                // Validate course code is unique
                if (courseData.CourseCodeExists(course.CourseCode))
                {
                    return BadRequest($"A course with code '{course.CourseCode}' already exists.");
                }

                // Insert course (this will set CourseID)
                courseData.InsertCourse(course);

                return Ok(new { Message = "Course created successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public IActionResult UpdateCourse(int id, [FromBody] Course course)
        {
            try
            {
                course.CourseID = id;

                // Validate required fields
                if (string.IsNullOrWhiteSpace(course.CourseCode))
                {
                    return BadRequest("Course code is required.");
                }

                if (string.IsNullOrWhiteSpace(course.CourseName))
                {
                    return BadRequest("Course name is required.");
                }

                if (string.IsNullOrWhiteSpace(course.Semester))
                {
                    return BadRequest("Semester is required.");
                }

                // Validate department exists
                var dept = deptData.GetDepartmentById(course.DepartmentID);
                if (dept == null)
                {
                    return BadRequest($"Department with ID {course.DepartmentID} does not exist.");
                }

                // Validate teacher exists
                var faculty = facultyData.GetFacultyById(course.TeacherID);
                if (faculty == null)
                {
                    return BadRequest($"Teacher with ID {course.TeacherID} does not exist.");
                }

                // Validate course code is unique (excluding current course)
                if (courseData.CourseCodeExists(course.CourseCode, id))
                {
                    return BadRequest($"Another course with code '{course.CourseCode}' already exists.");
                }

                courseData.UpdateCourse(course);
                return Ok(new { Message = $"Course {id} updated successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteCourse(int id)
        {
            try
            {
                int result = courseData.DeleteCourse(id);
                return Ok(new { Message = $"Course {id} deleted successfully."});
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
        }

        [HttpGet("search")]
        public IActionResult SearchCourses([FromQuery] string name)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(name))
                {
                    return GetCourses();
                }

                var courses = courseData.SearchCourses(name);
                return Ok(courses);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

    }
}
