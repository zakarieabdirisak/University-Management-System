using Microsoft.Data.SqlClient;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Data
{
    public class TeacherData
    {
        string conn = "data source=DESKTOP-ULJCTII;database=UniversityManagementDB;integrated security=true;trustservercertificate=true";
        // GET all faculty
        public List<Teacher> GetFaculty()
        {
            List<Teacher> TeacherList = new List<Teacher>();
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Teacher ORDER BY LastName";
            SqlCommand cmd = new SqlCommand(query, connection);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Teacher teacher = new Teacher()
                {
                    TeacherID = int.Parse(reader["TeacherID"].ToString()),
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    FirstName = reader["FirstName"].ToString(),
                    LastName = reader["LastName"].ToString(),
                    Email = reader["Email"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    Rank = reader["Rank"].ToString(),
                    HireDate = DateTime.Parse(reader["HireDate"].ToString())
                };
                TeacherList.Add(teacher);
            }
            connection.Close();
            return TeacherList;
        }

        // GET faculty by ID
        public Teacher GetFacultyById(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Teacher WHERE TeacherID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            Teacher teacher = null;
            if (reader.Read())
            {
                teacher = new Teacher()
                {
                    TeacherID = int.Parse(reader["TeacherID"].ToString()),
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    FirstName = reader["FirstName"].ToString(),
                    LastName = reader["LastName"].ToString(),
                    Email = reader["Email"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    Rank = reader["Rank"].ToString(),
                    HireDate = DateTime.Parse(reader["HireDate"].ToString())
                };
            }
            connection.Close();
            return teacher;
        }


        // INSERT Teacher
        
        public void InsertTeacher(Teacher teacher)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // Check if email exists
            string emailCheck = "SELECT COUNT(1) FROM Teacher WHERE Email = @email";
            SqlCommand emailCmd = new SqlCommand(emailCheck, connection);
            emailCmd.Parameters.AddWithValue("@email", teacher.Email);
            int emailExists = (int)emailCmd.ExecuteScalar();
            if (emailExists > 0)
            {
                throw new Exception($"Email '{teacher.Email}' already exists!");
            }

            // INSERT teacher - DON'T include TeacherID because it's auto-generated
            string query = @"INSERT INTO Teacher 
                        (DepartmentID, FirstName, LastName, Email, Phone, Rank, HireDate) 
                        VALUES 
                        (@DepartmentID, @FirstName, @LastName, @Email, @Phone, @Rank, @HireDate);
                        SELECT SCOPE_IDENTITY();";

            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@DepartmentID", teacher.DepartmentID);
            cmd.Parameters.AddWithValue("@FirstName", teacher.FirstName);
            cmd.Parameters.AddWithValue("@LastName", teacher.LastName);
            cmd.Parameters.AddWithValue("@Email", teacher.Email);
            cmd.Parameters.AddWithValue("@Phone", teacher.Phone ?? (object)DBNull.Value);
            cmd.Parameters.AddWithValue("@Rank", teacher.Rank);
            cmd.Parameters.AddWithValue("@HireDate", teacher.HireDate);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // UPDATE faculty
        public void UpdateTeacher(Teacher teacher)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // Check if teacher exists
            string check = "SELECT COUNT(1) FROM Teacher WHERE TeacherID = @id";
            SqlCommand checkcommand = new SqlCommand(check, connection);
            checkcommand.Parameters.AddWithValue("@id", teacher.TeacherID);
            int exists = (int)checkcommand.ExecuteScalar();
            if (exists == 0)
            {
                throw new Exception($"Teacher ID {teacher.TeacherID} does not exist");
            }

            // Check if email is taken by another teacher
            string emailCheck = "SELECT COUNT(1) FROM Teacher WHERE Email = @email AND TeacherID != @id";
            SqlCommand emailCmd = new SqlCommand(emailCheck, connection);
            emailCmd.Parameters.AddWithValue("@email", teacher.Email);
            emailCmd.Parameters.AddWithValue("@id", teacher.TeacherID);
            int emailExists = (int)emailCmd.ExecuteScalar();
            if (emailExists > 0)
            {
                throw new Exception($"Email '{teacher.Email}' is already taken by another teacher.");
            }

            string query = @"UPDATE Teacher SET DepartmentID = @DepartmentID, FirstName = @FirstName, 
                         LastName = @LastName, Email = @Email, Phone = @Phone, Rank = @Rank, 
                         HireDate = @HireDate WHERE TeacherID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", teacher.TeacherID);
            cmd.Parameters.AddWithValue("@DepartmentID", teacher.DepartmentID);
            cmd.Parameters.AddWithValue("@FirstName", teacher.FirstName);
            cmd.Parameters.AddWithValue("@LastName", teacher.LastName);
            cmd.Parameters.AddWithValue("@Email", teacher.Email);
            cmd.Parameters.AddWithValue("@Phone", teacher.Phone ?? (object)DBNull.Value);
            cmd.Parameters.AddWithValue("@Rank", teacher.Rank);
            cmd.Parameters.AddWithValue("@HireDate", teacher.HireDate);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // DELETE Teacher
        public int DeleteTeacher(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // 1. Check if teacher exists
            string check = "SELECT COUNT(1) FROM Teacher WHERE TeacherID = @id";
            SqlCommand checkCmd = new SqlCommand(check, connection);
            checkCmd.Parameters.AddWithValue("@id", id);
            int exists = (int)checkCmd.ExecuteScalar();

            if (exists == 0)
            {
                throw new Exception($"Teacher ID {id} not found");
            }

            // 2. Check if teacher has courses
            string checkCourses = "SELECT COUNT(1) FROM Course WHERE TeacherID = @id";
            SqlCommand courseCheck = new SqlCommand(checkCourses, connection);
            courseCheck.Parameters.AddWithValue("@id", id);
            int courseCount = (int)courseCheck.ExecuteScalar();

            if (courseCount > 0)
            {
                throw new Exception($"Cannot delete Teacher. They teach {courseCount} course(s). Delete courses first.");
            }

            // 3. Delete teacher
            string query = "DELETE FROM Teacher WHERE TeacherID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            cmd.ExecuteNonQuery();

            return id;
        }

        // SEARCH Teacher
        public List<Teacher> SearchFaculty(string name)
        {
            List<Teacher> TeacherList = new List<Teacher>();
            SqlConnection connection = new SqlConnection(conn);
            string query = @"SELECT * FROM Teacher WHERE FirstName LIKE @search OR 
                         LastName LIKE @search OR Email LIKE @search OR Rank LIKE @search 
                         ORDER BY LastName";
            SqlCommand cmd = new SqlCommand(query, connection);
            // Add % for partial matching
            cmd.Parameters.AddWithValue("@search", $"{name}");
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            while (reader.Read())
            {
                Teacher teacher = new Teacher()
                {
                    TeacherID = int.Parse(reader["TeacherID"].ToString()), // Fixed: TeacherID not FacultyID
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    FirstName = reader["FirstName"].ToString(),
                    LastName = reader["LastName"].ToString(),
                    Email = reader["Email"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    Rank = reader["Rank"].ToString(),
                    HireDate = DateTime.Parse(reader["HireDate"].ToString())
                };
                TeacherList.Add(teacher);
            }
            return TeacherList;
        }

        // Check if email exists
        public bool EmailExists(string email, int excludeId = 0)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                string query = "SELECT COUNT(1) FROM Teacher WHERE Email = @email AND TeacherID != @excludeId";
                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@email", email);
                cmd.Parameters.AddWithValue("@excludeId", excludeId);
                connection.Open();
                int count = (int)cmd.ExecuteScalar();
                return count > 0;
            }
        }
    }
}
