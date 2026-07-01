namespace UniversityManagementSystem.Model
{
    public class Teacher
    {
        public int TeacherID { get; set; }
        public int DepartmentID { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Rank { get; set; }
        public DateTime HireDate { get; set; }
    }
}
