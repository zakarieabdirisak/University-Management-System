using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using UniversityManagementSystem.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly UserData userData = new UserData();

        [HttpPost("login")]
        public IActionResult Login(LoginRequest request)
        {
            var user = userData.ValidateUser(request.username, request.userpassword);

            if (user == null)
            {
                return BadRequest(new
                {
                    message = "Invalid Username or Password"
                });
            }

            return Ok(new
            {
                id = user.Id,
                username = user.UserName,
                role = user.Role
            });
        }


        [HttpPost("register")]
        public IActionResult RegisterUser([FromBody] Users user)
        {
            try
            {
                // Validate
                if (string.IsNullOrWhiteSpace(user.UserName))
                {
                    return BadRequest(new { message = "Username is required." });
                }

                if (string.IsNullOrWhiteSpace(user.UserPassword))
                {
                    return BadRequest(new { message = "Password is required." });
                }

                if (user.UserPassword.Length < 6)
                {
                    return BadRequest(new { message = "Password must be at least 6 characters long." });
                }

                // Set default role
                if (string.IsNullOrWhiteSpace(user.Role))
                {
                    user.Role = "Admin";
                }

                // Validate role
                string[] validRoles = { "Admin", "User", "Manager" };
                if (!Array.Exists(validRoles, r => r == user.Role))
                {
                    return BadRequest(new { message = $"Invalid role. Valid roles: {string.Join(", ", validRoles)}" });
                }

                // Insert user
                userData.InsertUser(user);

                return Ok(new
                {
                    data = new
                    {
                        id = user.Id,
                        username = user.UserName,
                        role = user.Role
                    }
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Error: {ex.Message}" });
            }
        }

        [HttpGet]
        public IActionResult GetUsers()
        {
            try
            {
                var users = userData.GetUsers();

                // Map to clean response
                var response = users.Select(u => new
                {
                    id = u.Id,
                    username = u.UserName,
                    role = u.Role 
                });

                return Ok(new
                {
                    data = response
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Error: {ex.Message}" });
            }
        }

        // GET: api/User/5
        [HttpGet("{id}")]
        public IActionResult GetUser(int id)
        {
            try
            {
                var user = userData.GetUserById(id);
                if (user == null)
                {
                    return NotFound(new { message = $"User with ID {id} not found." });
                }
                return Ok(new
                {
                    data = user
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Error: {ex.Message}" });
            }
        }

        // PUT: api/User/5
        [HttpPut("{id}")]
        public IActionResult UpdateUser(int id, [FromBody] Users user)
        {
            try
            {
                user.Id = id;

                if (string.IsNullOrWhiteSpace(user.UserName))
                {
                    return BadRequest(new { message = "Username is required." });
                }

                userData.UpdateUser(user);
                return Ok(new
                {
                    code = 200,
                    message = $"User {id} updated successfully."
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Error: {ex.Message}" });
            }
        }

        // DELETE: api/User/5
        [HttpDelete("{id}")]
        public IActionResult DeleteUser(int id)
        {
            try
            {
                userData.DeleteUser(id);
                return Ok(new
                {
                    code = 200,
                    message = $"User {id} deleted successfully."
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Error: {ex.Message}" });
            }
        }
    }
}
