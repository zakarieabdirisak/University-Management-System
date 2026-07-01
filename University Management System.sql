-- ============================================================
--  University Management System
--  Phase 1: Database Creation + Sample Records
--  Tool: SQL Server
-- ============================================================
 
-- 1. Create & use the database
CREATE DATABASE UniversityManagementDB;
GO
USE UniversityManagementDB;
GO
 
-- ============================================================
--  TABLE 1: Departments
-- ============================================================
CREATE TABLE Departments (
    DepartmentID   INT PRIMARY KEY IDENTITY(1,1),
    DepartmentName NVARCHAR(100)  NOT NULL,
    DepartmentCode NVARCHAR(10)   NOT NULL UNIQUE,
    Phone          NVARCHAR(20),
    Email          NVARCHAR(100)
);
 
-- ============================================================
--  TABLE 2: Faculty
-- ============================================================
CREATE TABLE Faculty (
    FacultyID    INT PRIMARY KEY IDENTITY(1,1),
    DepartmentID INT NOT NULL,
    FirstName    NVARCHAR(50)  NOT NULL,
    LastName     NVARCHAR(50)  NOT NULL,
    Email        NVARCHAR(100) NOT NULL UNIQUE,
    Phone        NVARCHAR(20),
    Rank         NVARCHAR(30)  CHECK (Rank IN ('Lecturer','Assistant Professor','Associate Professor','Professor')),
    HireDate     DATE         NOT NULL,
    CONSTRAINT FK_Faculty_Department FOREIGN KEY (DepartmentID)
        REFERENCES Departments(DepartmentID)
);
 
-- ============================================================
--  TABLE 3: Courses
-- ============================================================
CREATE TABLE Courses (
    CourseID     INT PRIMARY KEY IDENTITY(1,1),
    DepartmentID INT NOT NULL,
    FacultyID    INT NOT NULL,
    CourseCode   NVARCHAR(15)  NOT NULL UNIQUE,
    CourseName   NVARCHAR(150) NOT NULL,
    Credits      INT NOT NULL CHECK (Credits BETWEEN 1 AND 6),
    Semester     NVARCHAR(20)  NOT NULL,
    CONSTRAINT FK_Course_Department FOREIGN KEY (DepartmentID)
        REFERENCES Departments(DepartmentID),
    CONSTRAINT FK_Course_Faculty FOREIGN KEY (FacultyID)
        REFERENCES Faculty(FacultyID)
);
 
-- ============================================================
--  TABLE 4: Students
-- ============================================================
CREATE TABLE Students (
    StudentID      INT PRIMARY KEY IDENTITY(1,1),
    FirstName      NVARCHAR(50) NOT NULL,
    LastName       NVARCHAR(50) NOT NULL,
    Email          NVARCHAR(100) NOT NULL UNIQUE,
    Phone          NVARCHAR(20),
    DateOfBirth    DATE NOT NULL,
    EnrollmentDate DATE NOT NULL DEFAULT GETDATE(),
    StudentStatus         NVARCHAR(20)  NOT NULL DEFAULT 'Active' CHECK (StudentStatus IN ('Active','Inactive','Graduated','Suspended'))
);
 
-- ============================================================
--  TABLE 5: Enrollments  (junction: Students <-> Courses)
-- ============================================================
CREATE TABLE Enrollments (
    EnrollmentID   INT PRIMARY KEY IDENTITY(1,1),
    StudentID      INT NOT NULL,
    CourseID       INT NOT NULL,
    EnrollmentDate DATE NOT NULL DEFAULT GETDATE(),
    Grade          NVARCHAR(5)  CHECK (Grade IN ('A','B+','B','C+','C','D+','D','F','N/A')),
    EnrollmentStatus NVARCHAR(20) NOT NULL DEFAULT 'Enrolled' CHECK (EnrollmentStatus IN ('Enrolled','Completed','Dropped','Failed')),
    CONSTRAINT FK_Enrollment_Student FOREIGN KEY (StudentID)
        REFERENCES Students(StudentID),
    CONSTRAINT FK_Enrollment_Course  FOREIGN KEY (CourseID)
        REFERENCES Courses(CourseID),
    CONSTRAINT UQ_Enrollment UNIQUE (StudentID, CourseID)   -- no duplicate enrollment
);
GO
 
-- ============================================================
--  SAMPLE RECORDS
-- ============================================================
 
-- Departments
INSERT INTO Departments (DepartmentName, DepartmentCode, Phone, Email) VALUES
('Computer Science',       'CS',   '+252-1-001', 'cs@university.edu'),
('Business Administration','BA',   '+252-1-002', 'ba@university.edu'),
('Engineering',            'ENG',  '+252-1-003', 'eng@university.edu'),
('Mathematics',            'MATH', '+252-1-004', 'math@university.edu'),
('English & Literature',   'ENG2', '+252-1-005', 'english@university.edu');
GO
 
-- Faculty
INSERT INTO Faculty (DepartmentID, FirstName, LastName, Email, Phone, Rank, HireDate) VALUES
(1, 'Ahmed',   'Hassan',    'ahmed.hassan@university.edu',    '+252-611-001', 'Professor',            '2015-01-10'),
(1, 'Fatima',  'Ali',       'fatima.ali@university.edu',      '+252-611-002', 'Associate Professor',  '2018-03-15'),
(2, 'Mohamed', 'Ibrahim',   'mohamed.ibrahim@university.edu', '+252-611-003', 'Assistant Professor',  '2019-06-01'),
(2, 'Hodan',   'Abdi',      'hodan.abdi@university.edu',      '+252-611-004', 'Lecturer',             '2021-09-01'),
(3, 'Omar',    'Yusuf',     'omar.yusuf@university.edu',      '+252-611-005', 'Professor',            '2013-07-20'),
(3, 'Safia',   'Mohamed',   'safia.mohamed@university.edu',   '+252-611-006', 'Associate Professor',  '2016-11-05'),
(4, 'Abdi',    'Warsame',   'abdi.warsame@university.edu',    '+252-611-007', 'Assistant Professor',  '2020-02-14'),
(5, 'Nimco',   'Farah',     'nimco.farah@university.edu',     '+252-611-008', 'Lecturer',             '2022-01-08');
GO
 
-- Courses
INSERT INTO Courses (DepartmentID, FacultyID, CourseCode, CourseName, Credits, Semester) VALUES
(1, 1, 'CS101',   'Introduction to Programming',       3, 'Fall 2025'),
(1, 2, 'CS201',   'Data Structures & Algorithms',      3, 'Fall 2025'),
(1, 1, 'CS301',   'Database Systems',                  3, 'Spring 2026'),
(2, 3, 'BA101',   'Principles of Management',          3, 'Fall 2025'),
(2, 4, 'BA201',   'Financial Accounting',              3, 'Spring 2026'),
(3, 5, 'ENG101',  'Engineering Mathematics',           4, 'Fall 2025'),
(4, 7, 'MATH201', 'Calculus II',                       4, 'Spring 2026'),
(5, 8, 'ENG201',  'Academic Writing & Communication',  2, 'Fall 2025');
GO
 
-- Students
INSERT INTO Students (FirstName, LastName, Email, Phone, DateOfBirth, EnrollmentDate, StudentStatus) VALUES
('Abdirahman', 'Muuse',    'abdirahman.muuse@student.edu',   '+252-612-101', '2002-03-14', '2023-09-01', 'Active'),
('Faadumo',    'Cali',     'faadumo.cali@student.edu',       '+252-612-102', '2001-07-22', '2022-09-01', 'Active'),
('Hassan',     'Dheere',   'hassan.dheere@student.edu',      '+252-612-103', '2003-11-05', '2024-09-01', 'Active'),
('Khadra',     'Jaamac',   'khadra.jaamac@student.edu',      '+252-612-104', '2000-01-30', '2021-09-01', 'Graduated'),
('Mahamud',    'Xirsi',    'mahamud.xirsi@student.edu',      '+252-612-105', '2002-06-18', '2023-09-01', 'Active'),
('Nuur',       'Cumar',    'nuur.cumar@student.edu',         '+252-612-106', '2001-09-09', '2022-09-01', 'Active'),
('Saado',      'Warsame',  'saado.warsame@student.edu',      '+252-612-107', '2003-04-25', '2024-09-01', 'Active'),
('Tariq',      'Abubakar', 'tariq.abubakar@student.edu',     '+252-612-108', '2000-12-03', '2020-09-01', 'Graduated'),
('Ubax',       'Farah',    'ubax.farah@student.edu',         '+252-612-109', '2002-08-17', '2023-09-01', 'Active'),
('Yahye',      'Ahmed',    'yahye.ahmed@student.edu',        '+252-612-110', '2004-02-11', '2024-09-01', 'Active');
GO
 
-- Enrollments
INSERT INTO Enrollments (StudentID, CourseID, EnrollmentDate, Grade, EnrollmentStatus) VALUES
(1, 1, '2025-09-01', 'A',   'Completed'),
(1, 2, '2025-09-01', 'B+',  'Completed'),
(2, 1, '2025-09-01', 'B',   'Completed'),
(2, 4, '2025-09-01', 'A',   'Completed'),
(3, 1, '2025-09-01', 'N/A', 'Enrolled'),
(3, 8, '2025-09-01', 'N/A', 'Enrolled'),
(5, 3, '2026-01-15', 'N/A', 'Enrolled'),
(5, 5, '2026-01-15', 'N/A', 'Enrolled'),
(6, 2, '2025-09-01', 'C+',  'Completed'),
(6, 6, '2025-09-01', 'B',   'Completed'),
(9, 7, '2026-01-15', 'N/A', 'Enrolled'),
(10,8, '2025-09-01', 'N/A', 'Enrolled');
GO
 

-- Full enrollment report (used in Report Page later)
SELECT
    s.StudentID,
    s.FirstName + ' ' + s.LastName   AS StudentName,
    c.CourseCode,
    c.CourseName,
    f.FirstName + ' ' + f.LastName   AS Instructor,
    d.DepartmentName,
    e.Grade,
    e.EnrollmentStatus
FROM Enrollments e
JOIN Students   s ON e.StudentID = s.StudentID
JOIN Courses    c ON e.CourseID  = c.CourseID
JOIN Faculty    f ON c.FacultyID = f.FacultyID
JOIN Departments d ON c.DepartmentID = d.DepartmentID
ORDER BY s.LastName, c.CourseCode;
GO
 

select * from Students
select * from Enrollments
select * from Faculty
select * from Departments
select * from Courses