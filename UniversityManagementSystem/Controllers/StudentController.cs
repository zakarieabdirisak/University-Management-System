using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentController : ControllerBase
    {
        private readonly StudentsData StudentData = new StudentsData();

        [HttpGet]
        public IActionResult GetStudents()
        {
            try
            {
                var students = StudentData.GetStudents();
                return Ok(students);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public IActionResult GetStudent(int id)
        {
            try
            {
                var student = StudentData.GetStudentById(id);
                if (student == null)
                {
                    return NotFound($"Student with ID {id} not found.");
                }
                return Ok(student);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPost]
        public IActionResult CreateStudent([FromBody] Student student)
        {
            try
            {
                // Validate required fields
                if (string.IsNullOrWhiteSpace(student.FirstName) || string.IsNullOrWhiteSpace(student.LastName))
                {
                    return BadRequest("First name and last name are required.");
                }

                // Check if email already exists
                if (StudentData.EmailExists(student.Email))
                {
                    return BadRequest("A student with this email already exists.");
                }

                StudentData.InsertStudent(student);
                return Ok(new { Message = "Student created successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public IActionResult UpdateStudent(int id, [FromBody] Student student)
        {
            try
            {
                student.StudentID = id;
                StudentData.UpdateStudent(student);
                return Ok(new { Message = $"Student id: {student.StudentID} updated successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteStudent(int id)
        {
            try
            {
                int result = StudentData.DeleteStudent(id);
                return Ok(new { Message = $"Student {id} deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
        }

        [HttpGet("search")]
        public IActionResult SearchStudents([FromQuery] string name)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(name))
                {
                    return GetStudents();
                }

                var students = StudentData.SearchStudents(name);
                return Ok(students);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }
    }
}

