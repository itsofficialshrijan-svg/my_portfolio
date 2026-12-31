-- Library management (MySQL 8+)
CREATE DATABASE IF NOT EXISTS library_db; USE library_db;
CREATE TABLE books (book_id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(200) NOT NULL, author VARCHAR(100) NOT NULL, copies INT UNSIGNED NOT NULL);
CREATE TABLE members (member_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL);
CREATE TABLE loans (
  loan_id INT AUTO_INCREMENT PRIMARY KEY, book_id INT NOT NULL, member_id INT NOT NULL, due DATE NOT NULL, returned DATE NULL,
  FOREIGN KEY (book_id) REFERENCES books(book_id), FOREIGN KEY (member_id) REFERENCES members(member_id));
INSERT INTO books (title, author, copies) VALUES ('Database System Concepts','Silberschatz',3), ('Learning SQL','Alan Beaulieu',1);
INSERT INTO members (name) VALUES ('Ram'), ('Hari'), ('Sita');
INSERT INTO loans (book_id, member_id, due) VALUES (2, 1, CURDATE() - INTERVAL 2 DAY);
-- Overdue report
SELECT m.name, b.title, DATEDIFF(CURDATE(), l.due) AS days_late
FROM loans l JOIN members m USING (member_id) JOIN books b USING (book_id)
WHERE l.returned IS NULL AND l.due < CURDATE();
