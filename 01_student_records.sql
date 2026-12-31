-- Student record management (MySQL 8+)
CREATE DATABASE IF NOT EXISTS student_db; USE student_db;
CREATE TABLE courses (course_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE students (student_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE);
CREATE TABLE enrolments (
  student_id INT NOT NULL, course_id INT NOT NULL, mark TINYINT UNSIGNED CHECK (mark <= 100),
  PRIMARY KEY (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(course_id));
INSERT INTO courses (name) VALUES ('Database Systems'), ('Programming');
INSERT INTO students (name, email) VALUES ('Ram','ram@example.com'), ('Hari','hari@example.com'), ('Sita','sita@example.com');
INSERT INTO enrolments VALUES (1,1,82), (1,2,74), (2,1,61), (3,2,91);
-- Report: average mark per student
SELECT s.name, COUNT(*) AS courses, ROUND(AVG(e.mark),1) AS average
FROM students s JOIN enrolments e USING (student_id) GROUP BY s.student_id, s.name ORDER BY average DESC;
