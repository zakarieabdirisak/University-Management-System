using Microsoft.Data.SqlClient;
using System.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Data
{
    public class DepartmentsData
    {
        string conn = "data source=DESKTOP-ULJCTII;database=UniversityManagementDB;integrated security=true;trustservercertificate=true";
        // GET all departments
        public List<Departments> GetDepartments()
        {
            List<Departments> departments = new List<Departments>();
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Departments ORDER BY DepartmentName";
            SqlCommand cmd = new SqlCommand(query, connection);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            while (reader.Read())
            {
                Departments dept = new Departments()
                {
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    DepartmentName = reader["DepartmentName"].ToString(),
                    DepartmentCode = reader["DepartmentCode"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    Email = reader["Email"].ToString()
                };
                departments.Add(dept);
            }
            connection.Close();
            return departments;
        }

        // GET department by ID
        public Departments GetDepartmentById(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Departments WHERE DepartmentID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            Departments dept = null;
            if (reader.Read())
            {
                dept = new Departments()
                {
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    DepartmentName = reader["DepartmentName"].ToString(),
                    DepartmentCode = reader["DepartmentCode"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    Email = reader["Email"].ToString()
                };
            }
            connection.Close();
            return dept;
        }

        // INSERT department
        public void InsertDepartment(Departments dept)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();
            // Check if department exists
            string checkCode = "SELECT COUNT(1) FROM Departments WHERE DepartmentCode = @code";
            SqlCommand checkCmd = new SqlCommand(checkCode, connection);
            checkCmd.Parameters.AddWithValue("@code", dept.DepartmentCode);
            int exists = (int)checkCmd.ExecuteScalar();

            if (exists > 0)
            {
                throw new Exception($"Department code '{dept.DepartmentCode}' already exists!");
            }

            // INSERT department
            string query = @"INSERT INTO Departments (DepartmentName, DepartmentCode, Phone, Email) 
                         VALUES (@DepartmentName, @DepartmentCode, @Phone, @Email);
                         SELECT SCOPE_IDENTITY();";

            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@DepartmentName", dept.DepartmentName);
            cmd.Parameters.AddWithValue("@DepartmentCode", dept.DepartmentCode);
            cmd.Parameters.AddWithValue("@Phone", dept.Phone ?? (object)DBNull.Value);
            cmd.Parameters.AddWithValue("@Email", dept.Email ?? (object)DBNull.Value);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // UPDATE department
        public void UpdateDepartment(Departments dept)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();
            // Check if department exists
            string check = "SELECT COUNT(1) FROM Departments WHERE DepartmentID = @id";
            SqlCommand checkcommand = new SqlCommand(check, connection);
            checkcommand.Parameters.AddWithValue("@id", dept.DepartmentID);
            int exists = (int)checkcommand.ExecuteScalar();

            if (exists == 0)
            {
                throw new Exception($"Department ID {dept.DepartmentID} does not exist");
            }

            // Check if code is taken by another department
            string checkCode = "SELECT COUNT(1) FROM Departments WHERE DepartmentCode = @code AND DepartmentID != @id";
            SqlCommand codeCmd = new SqlCommand(checkCode, connection);
            codeCmd.Parameters.AddWithValue("@code", dept.DepartmentCode);
            codeCmd.Parameters.AddWithValue("@id", dept.DepartmentID);
            int codeExists = (int)codeCmd.ExecuteScalar();

            if (codeExists > 0)
            {
                throw new Exception($"Department code '{dept.DepartmentCode}' is already taken by another department.");
            }

            // Update department
            string query = @"UPDATE Departments SET DepartmentName = @DepartmentName, 
                         DepartmentCode = @DepartmentCode, Phone = @Phone, Email = @Email 
                         WHERE DepartmentID = @id";

            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", dept.DepartmentID);
            cmd.Parameters.AddWithValue("@DepartmentName", dept.DepartmentName);
            cmd.Parameters.AddWithValue("@DepartmentCode", dept.DepartmentCode);
            cmd.Parameters.AddWithValue("@Phone", dept.Phone ?? (object)DBNull.Value);
            cmd.Parameters.AddWithValue("@Email", dept.Email ?? (object)DBNull.Value);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // DELETE department
        public int DeleteDepartment(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();
            // 1. Hubi in department-ku jiro
            string check = "SELECT COUNT(1) FROM Departments WHERE DepartmentID = @id";
            SqlCommand checkCmd = new SqlCommand(check, connection);
            checkCmd.Parameters.AddWithValue("@id", id);
            int exists = (int)checkCmd.ExecuteScalar();

            if (exists == 0)
            {
                throw new Exception($"Department ID {id} not found");
            }

            // 2. Hubi haddii department-ku leeyahay teachers (Teacher not Faculty)
            string checkTeacher = "SELECT COUNT(1) FROM Teacher WHERE DepartmentID = @id";
            SqlCommand teacherCheck = new SqlCommand(checkTeacher, connection);
            teacherCheck.Parameters.AddWithValue("@id", id);
            int teacherCount = (int)teacherCheck.ExecuteScalar();

            if (teacherCount > 0)
            {
                throw new Exception($"Cannot delete department. It has {teacherCount} teacher(s). Delete teachers first.");
            }

            // 3. Hubi haddii department-ku leeyahay courses (Course not Courses)
            string checkCourses = "SELECT COUNT(1) FROM Course WHERE DepartmentID = @id";
            SqlCommand courseCheck = new SqlCommand(checkCourses, connection);
            courseCheck.Parameters.AddWithValue("@id", id);
            int courseCount = (int)courseCheck.ExecuteScalar();

            if (courseCount > 0)
            {
                throw new Exception($"Cannot delete department. It has {courseCount} course(s). Delete courses first.");
            }

            // 4. Tirtir department
            string query = "DELETE FROM Departments WHERE DepartmentID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            cmd.ExecuteNonQuery();

            return id;
        }


        // Check if department code exists
        public bool DepartmentCodeExists(string code, int excludeId = 0)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT COUNT(1) FROM Departments WHERE DepartmentCode = @code AND DepartmentID != @excludeId";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@code", code);
            cmd.Parameters.AddWithValue("@excludeId", excludeId);
            connection.Open();
            int count = (int)cmd.ExecuteScalar();
            return count > 0;
        }

        // SEARCH departments
        public List<Departments> SearchDepartments(string name)
        {
            List<Departments> departments = new List<Departments>();
            SqlConnection connection = new SqlConnection(conn);
            string query = @"SELECT * FROM Departments WHERE DepartmentName LIKE @search OR 
                         DepartmentCode LIKE @search OR Email LIKE @search 
                         ORDER BY DepartmentName";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@search", $"{name}");
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            while (reader.Read())
            {
                Departments dept = new Departments()
                {
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    DepartmentName = reader["DepartmentName"].ToString(),
                    DepartmentCode = reader["DepartmentCode"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    Email = reader["Email"].ToString()
                };
                departments.Add(dept);
            }
            return departments;
        }
    }
}
