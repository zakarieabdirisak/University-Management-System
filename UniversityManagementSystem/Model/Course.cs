namespace UniversityManagementSystem.Model
{
    public class Course
    {
        public int CourseID { get; set; }
        public int DepartmentID { get; set; }
        public int TeacherID { get; set; }
        public string CourseCode { get; set; }
        public string CourseName { get; set; }
        public decimal CourseMoney { get; set; }
        public string Semester { get; set; }
    }
}
