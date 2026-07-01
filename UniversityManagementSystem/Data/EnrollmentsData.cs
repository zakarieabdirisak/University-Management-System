using Microsoft.Data.SqlClient;
using System.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Data
{
    public class EnrollmentsData
    {
        string conn = "data source=DESKTOP-ULJCTII;database=UniversityManagementDB;integrated security=true;trustservercertificate=true";
        // GET all enrollments - Simple version
        public List<Enrollments> GetEnrollments()
        {
            List<Enrollments> enrollments = new List<Enrollments>();
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Enrollments ORDER BY EnrollmentDate DESC";
            SqlCommand cmd = new SqlCommand(query, connection);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Enrollments enrollment = new Enrollments()
                {
                    EnrollmentID = int.Parse(reader["EnrollmentID"].ToString()),
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    EnrollmentStatus = reader["EnrollmentStatus"].ToString()
                };
                enrollments.Add(enrollment);
            }
            connection.Close();
            return enrollments;
        }

        // GET enrollment by ID - Simple version
        public Enrollments GetEnrollmentById(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Enrollments WHERE EnrollmentID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            Enrollments enrollment = null;
            if (reader.Read()) // Use if instead of while since ID is unique
            {
                enrollment = new Enrollments()
                {
                    EnrollmentID = int.Parse(reader["EnrollmentID"].ToString()),
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    EnrollmentStatus = reader["EnrollmentStatus"].ToString()
                };
            }
            connection.Close();
            return enrollment;
        }

        // GET enrollments by student ID - Simple version
        public List<Enrollments> GetEnrollmentsByStudent(int studentId)
        {
            List<Enrollments> enrollments = new List<Enrollments>();
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Enrollments WHERE StudentID = @studentId ORDER BY EnrollmentDate DESC";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@studentId", studentId);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Enrollments enrollment = new Enrollments()
                {
                    EnrollmentID = int.Parse(reader["EnrollmentID"].ToString()),
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    EnrollmentStatus = reader["EnrollmentStatus"].ToString()
                };
                enrollments.Add(enrollment);
            }
            return enrollments;
        }

        // INSERT enrollment
        public void InsertEnrollment(Enrollments enrollment)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // 1. Check if student exists
            string checkStudent = "SELECT COUNT(1) FROM Students WHERE StudentID = @studentId";
            SqlCommand studentCmd = new SqlCommand(checkStudent, connection);
            studentCmd.Parameters.AddWithValue("@studentId", enrollment.StudentID);
            int studentExists = (int)studentCmd.ExecuteScalar();
            if (studentExists == 0)
            {
                throw new Exception($"Student ID {enrollment.StudentID} does not exist");
            }

            // 2. Check if course exists
            string checkCourse = "SELECT COUNT(1) FROM Course WHERE CourseID = @courseId";
            SqlCommand courseCmd = new SqlCommand(checkCourse, connection);
            courseCmd.Parameters.AddWithValue("@courseId", enrollment.CourseID);
            int courseExists = (int)courseCmd.ExecuteScalar();
            if (courseExists == 0)
            {
                throw new Exception($"Course ID {enrollment.CourseID} does not exist");
            }

            // 3. Check 
            string checkDuplicate = "SELECT COUNT(1) FROM Enrollments WHERE StudentID = @studentId AND CourseID = @courseId";
            SqlCommand dupCmd = new SqlCommand(checkDuplicate, connection);
            dupCmd.Parameters.AddWithValue("@studentId", enrollment.StudentID);
            dupCmd.Parameters.AddWithValue("@courseId", enrollment.CourseID);
            int dupExists = (int)dupCmd.ExecuteScalar();
            if (dupExists > 0)
            {
                throw new Exception($"Student {enrollment.StudentID} is already enrolled in course {enrollment.CourseID}");
            }

            // 4. INSERT enrollment
            string query = @"INSERT INTO Enrollments 
                                (StudentID, CourseID, EnrollmentDate, EnrollmentStatus) 
                                VALUES 
                                (@StudentID, @CourseID, GETDATE(), @EnrollmentStatus);
                                SELECT SCOPE_IDENTITY();";

            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@StudentID", enrollment.StudentID);
            cmd.Parameters.AddWithValue("@CourseID", enrollment.CourseID);
            cmd.Parameters.AddWithValue("@EnrollmentStatus", enrollment.EnrollmentStatus);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // UPDATE enrollment
        public void UpdateEnrollment(Enrollments enrollment)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();
            string check = "SELECT COUNT(1) FROM Enrollments WHERE EnrollmentID = @id";
            SqlCommand checkcommand = new SqlCommand(check, connection);
            checkcommand.Parameters.AddWithValue("@id", enrollment.EnrollmentID);
            int exists = (int)checkcommand.ExecuteScalar();
            if (exists == 0)
            {
                throw new Exception($"Enrollment ID {enrollment.EnrollmentID} does not exist");
            }

            string query = @"UPDATE Enrollments SET 
                        EnrollmentStatus = @EnrollmentStatus 
                        WHERE EnrollmentID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", enrollment.EnrollmentID);
            cmd.Parameters.AddWithValue("@EnrollmentStatus", enrollment.EnrollmentStatus);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // DELETE enrollment
        public int DeleteEnrollment(int id)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                connection.Open();

                // 1. Hubi in enrollment-ku jiro
                string check = "SELECT COUNT(1) FROM Enrollments WHERE EnrollmentID = @id";
                SqlCommand checkCmd = new SqlCommand(check, connection);
                checkCmd.Parameters.AddWithValue("@id", id);
                int exists = (int)checkCmd.ExecuteScalar();

                if (exists == 0)
                {
                    throw new Exception($"Enrollment ID {id} not found");
                }

                // 2. Tirtir enrollment (ma laha wax ku xiran)
                string query = "DELETE FROM Enrollments WHERE EnrollmentID = @id";
                SqlCommand cmd = new SqlCommand(query, connection);
                cmd.Parameters.AddWithValue("@id", id);
                cmd.ExecuteNonQuery();

                return id;
            }
        }

        // SEARCH enrollments by student name or course - Simple version
        public List<Enrollments> SearchEnrollments(string name)
        {
            List<Enrollments> enrollments = new List<Enrollments>();
            SqlConnection connection = new SqlConnection(conn);
            string query = @"SELECT e.* 
                        FROM Enrollments e
                        JOIN Students s ON e.StudentID = s.StudentID
                        JOIN Course c ON e.CourseID = c.CourseID
                        WHERE s.FirstName LIKE @search OR s.LastName LIKE @search OR 
                              c.CourseName LIKE @search OR c.CourseCode LIKE @search OR
                              e.EnrollmentStatus LIKE @search
                        ORDER BY e.EnrollmentDate DESC";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@search", $"{name}");
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Enrollments enrollment = new Enrollments()
                {
                    EnrollmentID = int.Parse(reader["EnrollmentID"].ToString()),
                    StudentID = int.Parse(reader["StudentID"].ToString()),
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    EnrollmentDate = DateTime.Parse(reader["EnrollmentDate"].ToString()),
                    EnrollmentStatus = reader["EnrollmentStatus"].ToString()
                };
                enrollments.Add(enrollment);
            }
            return enrollments;
        }

        // Check if student is enrolled in course
        public bool IsStudentEnrolled(int studentId, int courseId, int excludeId = 0)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT COUNT(1) FROM Enrollments WHERE StudentID = @studentId AND CourseID = @courseId AND EnrollmentID != @excludeId";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@studentId", studentId);
            cmd.Parameters.AddWithValue("@courseId", courseId);
            cmd.Parameters.AddWithValue("@excludeId", excludeId);
            connection.Open();
            int count = (int)cmd.ExecuteScalar();
            return count > 0;
        }
    }
}
