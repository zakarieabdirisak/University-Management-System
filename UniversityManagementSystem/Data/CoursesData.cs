using Microsoft.Data.SqlClient;
using System.Data;
using UniversityManagementSystem.Model;

namespace UniversityManagementSystem.Data
{
    public class CoursesData
    {

        string conn = "data source=DESKTOP-ULJCTII;database=UniversityManagementDB;integrated security=true;trustservercertificate=true";
        // GET all courses
        public List<Course> GetCourses()
        {
            List<Course> courses = new List<Course>();
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Course ORDER BY CourseCode";
            SqlCommand cmd = new SqlCommand(query, connection);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            while (reader.Read())
            {
                Course course = new Course()
                {
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    TeacherID = int.Parse(reader["TeacherID"].ToString()),
                    CourseCode = reader["CourseCode"].ToString(),
                    CourseName = reader["CourseName"].ToString(),
                    CourseMoney = decimal.Parse(reader["CourseMoney"].ToString()), 
                    Semester = reader["Semester"].ToString()
                };
                courses.Add(course);
            }
            return courses;
        }

        // GET course by ID
        public Course GetCourseById(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT * FROM Course WHERE CourseID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            Course course = null;
            if (reader.Read())
            {
                course = new Course()
                {
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    TeacherID = int.Parse(reader["TeacherID"].ToString()), 
                    CourseCode = reader["CourseCode"].ToString(),
                    CourseName = reader["CourseName"].ToString(),
                    CourseMoney = decimal.Parse(reader["CourseMoney"].ToString()), 
                    Semester = reader["Semester"].ToString()
                };
            }
            return course;
        }

        // INSERT course
        public void InsertCourse(Course course)
        {

            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // Check if course code exists
            string checkCode = "SELECT COUNT(1) FROM Course WHERE CourseCode = @code";
            SqlCommand codeCmd = new SqlCommand(checkCode, connection);
            codeCmd.Parameters.AddWithValue("@code", course.CourseCode);
            int codeExists = (int)codeCmd.ExecuteScalar();
            if (codeExists > 0)
            {
                throw new Exception($"Course code '{course.CourseCode}' already exists");
            }

            // Check if teacher exists - FIXED: Use TeacherID
            string checkTeacher = "SELECT COUNT(1) FROM Teacher WHERE TeacherID = @teacherId";
            SqlCommand teacherCmd = new SqlCommand(checkTeacher, connection);
            teacherCmd.Parameters.AddWithValue("@teacherId", course.TeacherID);
            int teacherExists = (int)teacherCmd.ExecuteScalar();
            if (teacherExists == 0)
            {
                throw new Exception($"Teacher ID {course.TeacherID} does not exist");
            }

            // Check if department exists
            string checkDept = "SELECT COUNT(1) FROM Departments WHERE DepartmentID = @deptId";
            SqlCommand deptCmd = new SqlCommand(checkDept, connection);
            deptCmd.Parameters.AddWithValue("@deptId", course.DepartmentID);
            int deptExists = (int)deptCmd.ExecuteScalar();
            if (deptExists == 0)
            {
                throw new Exception($"Department ID {course.DepartmentID} does not exist");
            }

            // INSERT course
            string query = @"INSERT INTO Course (DepartmentID, TeacherID, CourseCode, CourseName, CourseMoney, Semester) 
                                 VALUES (@DepartmentID, @TeacherID, @CourseCode, @CourseName, @CourseMoney, @Semester);
                                 SELECT SCOPE_IDENTITY();";

            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@DepartmentID", course.DepartmentID);
            cmd.Parameters.AddWithValue("@TeacherID", course.TeacherID);
            cmd.Parameters.AddWithValue("@CourseCode", course.CourseCode);
            cmd.Parameters.AddWithValue("@CourseName", course.CourseName);
            cmd.Parameters.AddWithValue("@CourseMoney", course.CourseMoney);
            cmd.Parameters.AddWithValue("@Semester", course.Semester);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // UPDATE course
        public void UpdateCourse(Course course)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();
            // Check if course exists
            string check = "SELECT COUNT(1) FROM Course WHERE CourseID = @id";
            SqlCommand checkcommand = new SqlCommand(check, connection);
            checkcommand.Parameters.AddWithValue("@id", course.CourseID);
            int exists = (int)checkcommand.ExecuteScalar();
            if (exists == 0)
            {
                throw new Exception($"Course ID {course.CourseID} does not exist");
            }

            // Check if teacher exists
            string checkTeacher = "SELECT COUNT(1) FROM Teacher WHERE TeacherID = @teacherId";
            SqlCommand teacherCmd = new SqlCommand(checkTeacher, connection);
            teacherCmd.Parameters.AddWithValue("@teacherId", course.TeacherID);
            int teacherExists = (int)teacherCmd.ExecuteScalar();
            if (teacherExists == 0)
            {
                throw new Exception($"Teacher ID {course.TeacherID} does not exist");
            }

            // Check if department exists
            string checkDept = "SELECT COUNT(1) FROM Departments WHERE DepartmentID = @deptId";
            SqlCommand deptCmd = new SqlCommand(checkDept, connection);
            deptCmd.Parameters.AddWithValue("@deptId", course.DepartmentID);
            int deptExists = (int)deptCmd.ExecuteScalar();
            if (deptExists == 0)
            {
                throw new Exception($"Department ID {course.DepartmentID} does not exist");
            }

            // Check if course code is taken by another course
            string checkCode = "SELECT COUNT(1) FROM Course WHERE CourseCode = @code AND CourseID != @id";
            SqlCommand codeCmd = new SqlCommand(checkCode, connection);
            codeCmd.Parameters.AddWithValue("@code", course.CourseCode);
            codeCmd.Parameters.AddWithValue("@id", course.CourseID);
            int codeExists = (int)codeCmd.ExecuteScalar();
            if (codeExists > 0)
            {
                throw new Exception($"Course code '{course.CourseCode}' is already taken by another course.");
            }

            string query = @"UPDATE Course SET DepartmentID = @DepartmentID, TeacherID = @TeacherID, 
                                 CourseCode = @CourseCode, CourseName = @CourseName, CourseMoney = @CourseMoney, 
                                 Semester = @Semester WHERE CourseID = @id";

            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", course.CourseID);
            cmd.Parameters.AddWithValue("@DepartmentID", course.DepartmentID);
            cmd.Parameters.AddWithValue("@TeacherID", course.TeacherID);
            cmd.Parameters.AddWithValue("@CourseCode", course.CourseCode);
            cmd.Parameters.AddWithValue("@CourseName", course.CourseName);
            cmd.Parameters.AddWithValue("@CourseMoney", course.CourseMoney);
            cmd.Parameters.AddWithValue("@Semester", course.Semester);
            cmd.ExecuteNonQuery();
            connection.Close();
        }

        // DELETE course
        public int DeleteCourse(int id)
        {
            SqlConnection connection = new SqlConnection(conn);
            connection.Open();

            // Check if course exists
            string check = "SELECT COUNT(1) FROM Course WHERE CourseID = @id";
            SqlCommand checkCmd = new SqlCommand(check, connection);
            checkCmd.Parameters.AddWithValue("@id", id);
            int exists = (int)checkCmd.ExecuteScalar();

            if (exists == 0)
            {
                throw new Exception($"Course ID {id} not found");
            }

            // Check if course has enrollments
            string checkEnroll = "SELECT COUNT(1) FROM Enrollments WHERE CourseID = @id";
            SqlCommand enrollCheck = new SqlCommand(checkEnroll, connection);
            enrollCheck.Parameters.AddWithValue("@id", id);
            int enrollCount = (int)enrollCheck.ExecuteScalar();

            if (enrollCount > 0)
            {
                throw new Exception($"Cannot delete course. It has {enrollCount} enrollment(s). Delete enrollments first.");
            }

            // Delete course
            string query = "DELETE FROM Course WHERE CourseID = @id";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@id", id);
            cmd.ExecuteNonQuery();

            return id;
        }

        // SEARCH courses
        public List<Course> SearchCourses(string searchTerm)
        {
            List<Course> courses = new List<Course>();
            SqlConnection connection = new SqlConnection(conn);
            string query = @"SELECT * FROM Course 
                                WHERE CourseCode LIKE @search OR 
                                      CourseName LIKE @search OR 
                                      Semester LIKE @search
                                ORDER BY CourseCode";
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@search", $"%{searchTerm}%");
            connection.Open();
            SqlDataReader reader = cmd.ExecuteReader();

            while (reader.Read())
            {
                Course course = new Course()
                {
                    CourseID = int.Parse(reader["CourseID"].ToString()),
                    DepartmentID = int.Parse(reader["DepartmentID"].ToString()),
                    TeacherID = int.Parse(reader["TeacherID"].ToString()),
                    CourseCode = reader["CourseCode"].ToString(),
                    CourseName = reader["CourseName"].ToString(),
                    CourseMoney = decimal.Parse(reader["CourseMoney"].ToString()),
                    Semester = reader["Semester"].ToString()
                };
                courses.Add(course);
            }
            connection.Close();
            return courses;
        }

        // Check if course code exists
        public bool CourseCodeExists(string code, int excludeId = 0)
        {
            SqlConnection connection = new SqlConnection(conn);
            string query = "SELECT COUNT(1) FROM Course WHERE CourseCode = @code AND CourseID != @excludeId"; // Fixed: Course not Courses
            SqlCommand cmd = new SqlCommand(query, connection);
            cmd.Parameters.AddWithValue("@code", code);
            cmd.Parameters.AddWithValue("@excludeId", excludeId);
            connection.Open();
            int count = (int)cmd.ExecuteScalar();
            return count > 0;
        }
    }
}
