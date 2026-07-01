using Microsoft.Data.SqlClient;
using System.Security.Cryptography;
using System.Text;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Data
{
    public class UserData
    {
        string conn = "data source=DESKTOP-ULJCTII;database=UniversityManagementDB;integrated security=true;trustservercertificate=true";

        private string HashPassword(string password)
        {
            using (SHA256 sha256 = SHA256.Create())
            {
                byte[] hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        public List<Users> GetUsers()
        {
            List<Users> users = new List<Users>();
            using (SqlConnection connection = new SqlConnection(conn))
            {
                string query = "SELECT Id, UserName, Role FROM Users ORDER BY UserName";
                SqlCommand cmd = new SqlCommand(query, connection);
                connection.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                while (reader.Read())
                {
                    Users user = new Users()
                    {
                        Id = int.Parse(reader["Id"].ToString()),
                        UserName = reader["UserName"].ToString(),
                        Role = reader["Role"].ToString(),
                        UserPassword = null
                    };
                    users.Add(user);
                }
            }
            return users;
        }

        public Users GetUserById(int id)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                string query = "SELECT Id, UserName, Role FROM Users WHERE Id = @id";
                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@id", id);
                connection.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                Users user = null;
                if (reader.Read())
                {
                    user = new Users()
                    {
                        Id = int.Parse(reader["Id"].ToString()),
                        UserName = reader["UserName"].ToString(),
                        Role = reader["Role"].ToString(),
                        UserPassword = null
                    };
                }
                return user;
            }
        }

        public Users GetUserByUsername(string username)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                string query = "SELECT Id, UserName, UserPassword, Role FROM Users WHERE UserName = @username";
                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@username", username);
                connection.Open();
                SqlDataReader reader = cmd.ExecuteReader();

                Users user = null;
                if (reader.Read())
                {
                    user = new Users()
                    {
                        Id = int.Parse(reader["Id"].ToString()),
                        UserName = reader["UserName"].ToString(),
                        UserPassword = reader["UserPassword"].ToString(),
                        Role = reader["Role"].ToString()
                    };
                }
                return user;
            }
        }

        public void InsertUser(Users user)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                connection.Open();

                // Check if username exists
                string checkUsername = "SELECT COUNT(1) FROM Users WHERE UserName = @username";
                SqlCommand checkCmd = new SqlCommand(checkUsername, connection);
                checkCmd.Parameters.AddWithValue("@username", user.UserName);
                int exists = (int)checkCmd.ExecuteScalar();

                if (exists > 0)
                {
                    throw new Exception($"Username '{user.UserName}' already exists!");
                }

                string hashedPassword = HashPassword(user.UserPassword);

                string query = @"INSERT INTO Users (UserName, UserPassword, Role) 
                                 VALUES (@UserName, @UserPassword, @Role);
                                 SELECT SCOPE_IDENTITY();";

                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@UserName", user.UserName);
                cmd.Parameters.AddWithValue("@UserPassword", hashedPassword);
                cmd.Parameters.AddWithValue("@Role", user.Role ?? "Admin");

                int newId = Convert.ToInt32(cmd.ExecuteScalar());
                user.Id = newId;
                user.UserPassword = null;
            }
        }

        public void UpdateUser(Users user)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                connection.Open();

                string check = "SELECT COUNT(1) FROM Users WHERE Id = @id";
                SqlCommand checkCmd = new SqlCommand(check, connection);
                checkCmd.Parameters.AddWithValue("@id", user.Id);
                int exists = (int)checkCmd.ExecuteScalar();

                if (exists == 0)
                {
                    throw new Exception($"User ID {user.Id} does not exist");
                }

                string checkUsername = "SELECT COUNT(1) FROM Users WHERE UserName = @username AND Id != @id";
                SqlCommand usernameCmd = new SqlCommand(checkUsername, connection);
                usernameCmd.Parameters.AddWithValue("@username", user.UserName);
                usernameCmd.Parameters.AddWithValue("@id", user.Id);
                int usernameExists = (int)usernameCmd.ExecuteScalar();

                if (usernameExists > 0)
                {
                    throw new Exception($"Username '{user.UserName}' is already taken.");
                }

                string query = @"UPDATE Users SET UserName = @UserName, Role = @Role WHERE Id = @id";

                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@id", user.Id);
                cmd.Parameters.AddWithValue("@UserName", user.UserName);
                cmd.Parameters.AddWithValue("@Role", user.Role);
                cmd.ExecuteNonQuery();
            }
        }

        public void UpdateUserPassword(int id, string newPassword)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                connection.Open();

                string check = "SELECT COUNT(1) FROM Users WHERE Id = @id";
                SqlCommand checkCmd = new SqlCommand(check, connection);
                checkCmd.Parameters.AddWithValue("@id", id);
                int exists = (int)checkCmd.ExecuteScalar();

                if (exists == 0)
                {
                    throw new Exception($"User ID {id} does not exist");
                }

                string hashedPassword = HashPassword(newPassword);

                string query = "UPDATE Users SET UserPassword = @UserPassword WHERE Id = @id";
                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@id", id);
                cmd.Parameters.AddWithValue("@UserPassword", hashedPassword);
                cmd.ExecuteNonQuery();
            }
        }

        public int DeleteUser(int id)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                connection.Open();

                string check = "SELECT COUNT(1) FROM Users WHERE Id = @id";
                SqlCommand checkCmd = new SqlCommand(check, connection);
                checkCmd.Parameters.AddWithValue("@id", id);
                int exists = (int)checkCmd.ExecuteScalar();

                if (exists == 0)
                {
                    throw new Exception($"User ID {id} not found");
                }

                string query = "DELETE FROM Users WHERE Id = @id";
                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@id", id);
                cmd.ExecuteNonQuery();

                return id;
            }
        }

        public Users ValidateUser(string username, string password)
        {
            try
            {
                // Log the attempt
                Console.WriteLine($"Validating user: {username}");

                var user = GetUserByUsername(username);
                if (user == null)
                {
                    Console.WriteLine($"User {username} not found");
                    return null;
                }

                // Hash the input password
                string hashedInputPassword = HashPassword(password);
                Console.WriteLine($"Stored hash: {user.UserPassword}");
                Console.WriteLine($"Input hash: {hashedInputPassword}");

                if (user.UserPassword == hashedInputPassword)
                {
                    user.UserPassword = null;
                    return user;
                }

                Console.WriteLine($"Password mismatch for {username}");
                return null;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ValidateUser Error: {ex.Message}");
                throw;
            }
        }

    }
}
