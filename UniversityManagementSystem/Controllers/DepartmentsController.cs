using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DepartmentsController : ControllerBase
    {
        private readonly DepartmentsData DepartmentData = new DepartmentsData();

        [HttpGet]
        public IActionResult GetDepartments()
        {
            try
            {
                var departments = DepartmentData.GetDepartments();
                return Ok(departments);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public IActionResult GetDepartment(int id)
        {
            try
            {
                var dept = DepartmentData.GetDepartmentById(id);
                if (dept == null)
                {
                    return NotFound($"Department with ID {id} not found.");
                }
                return Ok(dept);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPost]
        public IActionResult CreateDepartment([FromBody] Departments dept)
        {
            try
            {
                // Validate required fields
                if (string.IsNullOrWhiteSpace(dept.DepartmentName))
                {
                    return BadRequest("Department name is required.");
                }

                if (string.IsNullOrWhiteSpace(dept.DepartmentCode))
                {
                    return BadRequest("Department code is required.");
                }

                // Check if department exists
                if (DepartmentData.DepartmentCodeExists(dept.DepartmentCode))
                {
                    return BadRequest("A department with this code already exists.");
                }

                DepartmentData.InsertDepartment(dept);
                return Ok(new { Message = "Department created successfully" });
                
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public IActionResult UpdateDepartment(int id, [FromBody] Departments dept)
        {
            try
            {
                dept.DepartmentID = id;
                DepartmentData.UpdateDepartment(dept);
                return Ok(new { Message = $"Department {id} updated successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }


        [HttpDelete("{id}")]
        public IActionResult DeleteDepartment(int id)
        {
            try
            {
                int result = DepartmentData.DeleteDepartment(id);
                return Ok(new { Message = $"Department {id} deleted successfully."});
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
        }

        [HttpGet("search")]
        public IActionResult SearchDepartments([FromQuery] string term)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(term))
                {
                    return GetDepartments();
                }

                var departments = DepartmentData.SearchDepartments(term);
                return Ok(departments);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }
    }
}
