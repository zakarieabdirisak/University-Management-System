using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TeacherController : ControllerBase
    {
        private readonly TeacherData teacherData = new TeacherData();
        private readonly DepartmentsData DepartmentData = new DepartmentsData();


        [HttpGet]
        public IActionResult GetFaculty()
        {
            try
            {
                var faculty = teacherData.GetFaculty();
                return Ok(faculty);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public IActionResult GetFaculty(int id)
        {
            try
            {
                var faculty = teacherData.GetFacultyById(id);
                if (faculty == null)
                {
                    return NotFound($"Faculty with ID {id} not found.");
                }
                return Ok(faculty);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }


        [HttpPost]
        public IActionResult CreateFaculty([FromBody] Teacher teacher)
        {
            try
            {
                // Validate required fields
                if (string.IsNullOrWhiteSpace(teacher.FirstName) || string.IsNullOrWhiteSpace(teacher.LastName))
                {
                    return BadRequest("First name and last name are required.");
                }

                // Validate email
                if (teacherData.EmailExists(teacher.Email))
                {
                    return BadRequest("A faculty member with this email already exists.");
                }

                // Validate DepartmentID
                if (teacher.DepartmentID <= 0)
                {
                    return BadRequest("DepartmentID must be a positive integer.");
                }

                // Validate department exists
                var dept = DepartmentData.GetDepartmentById(teacher.DepartmentID);
                if (dept == null)
                {
                    return BadRequest($"Department with ID {teacher.DepartmentID} does not exist.");
                }

                // Validate rank (check database constraint)
                string[] validRanks = { "Lecturer", "Assistant Professor", "Professor" }; // Same as database
                bool isValidRank = false;
                foreach (var rank in validRanks)
                {
                    if (teacher.Rank == rank)
                    {
                        isValidRank = true;
                        break;
                    }
                }
                if (!isValidRank)
                {
                    return BadRequest($"Invalid rank. Valid ranks: {string.Join(", ", validRanks)}");
                }

                teacherData.InsertTeacher(teacher);
                return Ok(new { Message = "Teacher created successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }



        [HttpPut("{id}")]
        public IActionResult UpdateFaculty(int id, [FromBody] Teacher teacher)
        {
            try
            {
                teacher.TeacherID = id;

                // Validate department exists
                var dept = DepartmentData.GetDepartmentById(teacher.DepartmentID);
                if (dept == null)
                {
                    return BadRequest($"Department with ID {teacher.DepartmentID} does not exist.");
                }

                // Validate rank
                string[] validRanks = { "Lecturer", "Assistant Professor", "Associate Professor", "Professor" };
                bool isValidRank = false;
                foreach (var rank in validRanks)
                {
                    if (teacher.Rank == rank)
                    {
                        isValidRank = true;
                        break;
                    }
                }
                if (!isValidRank)
                {
                    return BadRequest($"Invalid rank. Valid ranks: {string.Join(", ", validRanks)}");
                }

                teacherData.UpdateTeacher(teacher);
                return Ok(new { Message = $"Teacher {teacher.TeacherID} updated successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }


        [HttpDelete("{id}")]
        public IActionResult DeleteFaculty(int id)
        {
            try
            {
                teacherData.DeleteTeacher(id);
                return Ok(new { Message = $"Teacher {id} deleted successfully."});
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
        }


        [HttpGet("search")]
        public IActionResult SearchFaculty([FromQuery] string name)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(name))
                {
                    return GetFaculty();
                }

                var faculty = teacherData.SearchFaculty(name);
                return Ok(faculty);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        
        [HttpGet("department/{departmentId}")]
        public IActionResult GetFacultyByDepartment(int departmentId)
        {
            try
            {
                var allFaculty = teacherData.GetFaculty();
                var filtered = new List<Teacher>();

                foreach (var f in allFaculty)
                {
                    if (f.DepartmentID == departmentId)
                    {
                        filtered.Add(f);
                    }
                }

                return Ok(filtered);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }
    }
}
