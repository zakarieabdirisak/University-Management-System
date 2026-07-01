using Microsoft.Data.SqlClient;
using System.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Data
{
    public class StudentsData
    {
        // Create Connection
        string conn = "data source=DESKTOP-ULJCTII;database=UniversityManagementDB;integrated security=true;trustservercertificate=true";
        // GET all students
        public List<Student> GetStudents()
        {
            List<Student> students = new List<Student>();
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Students ORDER BY LastName";
            SqlCommand cmd = new SqlCommand(query, connection);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Student student = new Student()
                {
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    FirstName = reader["FirstName"].ToString(),
                    LastName = reader["LastName"].ToString(),
                    Email = reader["Email"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    DateOfBirth = DateTime.Parse(reader["DateOfBirth"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    StudentStatus = reader["StudentStatus"].ToString()
                };
                students.Add(student);
            }
            connection.Close();
            return students;     
        }
        // GET student by ID
        public Student GetStudentById(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Students WHERE StudentID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            Student student = null;
            while (reader.Read())
            {
                student = new Student()
                {
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    FirstName = reader["FirstName"].ToString(),
                    LastName = reader["LastName"].ToString(),
                    Email = reader["Email"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    DateOfBirth = DateTime.Parse(reader["DateOfBirth"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    StudentStatus = reader["StudentStatus"].ToString()
                };
            }
            connection.Close();
            return student;
        }
        public void InsertStudent(Student student)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // Check if email exists
            string emailCheck = "SELECT COUNT(1) FROM Students WHERE Email = @email";
            SqlCommand emailCmd = new SqlCommand(emailCheck, connection);
            emailCmd.Parameters.AddWithValue("@email", student.Email);
            int emailExists = (int)emailCmd.ExecuteScalar();
            if (emailExists > 0)
            {
                throw new Exception($"Email '{student.Email}' already exists!");
            }

            // INSERT student - DON'T include StudentID because it's auto-generated
            string query = @"INSERT INTO Students 
                    (FirstName, LastName, Email, Phone, DateOfBirth, EnrollmentDate, StudentStatus) 
                    VALUES 
                    (@FirstName, @LastName, @Email, @Phone, @DateOfBirth, GETDATE(), @StudentStatus);
                    SELECT SCOPE_IDENTITY();";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@FirstName", student.FirstName);
            cmd.Parameters.AddWithValue("@LastName", student.LastName);
            cmd.Parameters.AddWithValue("@Email", student.Email);
            cmd.Parameters.AddWithValue("@Phone", student.Phone ?? (object)DBNull.Value);
            cmd.Parameters.AddWithValue("@DateOfBirth", student.DateOfBirth);
            cmd.Parameters.AddWithValue("@StudentStatus", student.StudentStatus);
            cmd.ExecuteNonQuery();
            connection.Close();
        }
        // UPDATE student
        public void UpdateStudent(Student student)
        {
            SqlConnection cnn = new SqlConnection(conn);
            // Check if student exists
            string check = "SELECT COUNT(1) FROM Students WHERE StudentID = @id";
            SqlCommand checkcommand = new SqlCommand(check, cnn);
            checkcommand.Parameters.AddWithValue("@id", student.StudentID);
            cnn.Open();
            int exists = (int)checkcommand.ExecuteScalar();
            if (exists == 0)
            {
                throw new Exception($"Student ID {student.StudentID} does not exist");
            }
            // Update student
            string query = @"UPDATE Students SET FirstName = @FirstName, LastName = @LastName, 
                     Email = @Email, Phone = @Phone, DateOfBirth = @DateOfBirth, 
                     StudentStatus = @StudentStatus WHERE StudentID = @id";
            SqlCommand cmd = new SqlCommand(query, cnn);
            cmd.Parameters.AddWithValue("@id", student.StudentID);
            cmd.Parameters.AddWithValue("@FirstName", student.FirstName);
            cmd.Parameters.AddWithValue("@LastName", student.LastName);
            cmd.Parameters.AddWithValue("@Email", student.Email);
            cmd.Parameters.AddWithValue("@Phone", student.Phone);
            cmd.Parameters.AddWithValue("@DateOfBirth", student.DateOfBirth);
            cmd.Parameters.AddWithValue("@StudentStatus", student.StudentStatus);
            cmd.ExecuteNonQuery();
            cnn.Close();
        }
        // DELETE student
        public int DeleteStudent(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // 1. Hubi in student-ku jiro
            string check = "SELECT COUNT(1) FROM Students WHERE StudentID = @id";
            SqlCommand checkCmd = new SqlCommand(check, connection);
            checkCmd.Parameters.AddWithValue("@id", id);
            int exists = (int)checkCmd.ExecuteScalar();

            if (exists == 0)
            {
                throw new Exception($"Student ID {id} not found");
            }

            // 2. Hubi haddii student-ku leeyahay enrollments
            string checkEnroll = "SELECT COUNT(1) FROM Enrollments WHERE StudentID = @id";
            SqlCommand enrollCheck = new SqlCommand(checkEnroll, connection);
            enrollCheck.Parameters.AddWithValue("@id", id);
            int enrollCount = (int)enrollCheck.ExecuteScalar();

            if (enrollCount > 0)
            {
                throw new Exception($"Cannot delete student. They are enrolled in {enrollCount} course(s). Delete enrollments first.");
            }

            // 3. Tirtir student
            string query = "DELETE FROM Students WHERE StudentID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            cmd.ExecuteNonQuery();

            return id;
        }
        // SEARCH students
        public List<Student> SearchStudents(string name)
        {
            List<Student> students = new List<Student>();
            SqlConnection connection = new SqlConnection(conn);
            string query = @"SELECT * FROM Students WHERE FirstName LIKE @search OR 
                     LastName LIKE @search OR Email LIKE @search OR 
                     StudentStatus LIKE @search ORDER BY LastName";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@search", $"{name}");
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Student student = new Student()
                {
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    FirstName = reader["FirstName"].ToString(),
                    LastName = reader["LastName"].ToString(),
                    Email = reader["Email"].ToString(),
                    Phone = reader["Phone"].ToString(),
                    DateOfBirth = DateTime.Parse(reader["DateOfBirth"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    StudentStatus = reader["StudentStatus"].ToString()
                };
                students.Add(student);
            }
            connection.Close();
            return students;
        }
        // Check if email exists
        public bool EmailExists(string email, int excludeId = 0)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT COUNT(1) FROM Students WHERE Email = @email AND StudentID != @excludeId";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@email", email);
            cmd.Parameters.AddWithValue("@excludeId", excludeId);
            connection.Open();
            int count = (int)cmd.ExecuteScalar();
            connection.Close();
            return count > 0;
        }
    }
}
