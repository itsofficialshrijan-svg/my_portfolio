-- Hotel room booking (MySQL 8+)
CREATE DATABASE IF NOT EXISTS hotel_db; USE hotel_db;
CREATE TABLE rooms (room_no INT PRIMARY KEY, type VARCHAR(40) NOT NULL, nightly_rate DECIMAL(8,2) NOT NULL CHECK (nightly_rate > 0));
CREATE TABLE guests (guest_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL);
CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY, room_no INT NOT NULL, guest_id INT NOT NULL,
  check_in DATE NOT NULL, check_out DATE NOT NULL, CHECK (check_out > check_in),
  FOREIGN KEY (room_no) REFERENCES rooms(room_no), FOREIGN KEY (guest_id) REFERENCES guests(guest_id),
  INDEX (room_no, check_in, check_out));
INSERT INTO rooms VALUES (101,'Standard',120), (201,'Deluxe',180);
INSERT INTO guests (name) VALUES ('Ram'), ('Hari'), ('Sita');
-- Book only if free. The row lock stops two people booking the same room at once.
DELIMITER //
CREATE PROCEDURE book_room(IN p_room INT, IN p_guest INT, IN p_in DATE, IN p_out DATE)
BEGIN
  DECLARE v_room INT;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  SELECT room_no INTO v_room FROM rooms WHERE room_no = p_room FOR UPDATE;
  IF EXISTS (SELECT 1 FROM bookings WHERE room_no = p_room AND check_in < p_out AND check_out > p_in FOR UPDATE) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Room already booked for those dates';
  END IF;
  INSERT INTO bookings (room_no, guest_id, check_in, check_out) VALUES (p_room, p_guest, p_in, p_out);
  COMMIT;
END //
DELIMITER ;
CALL book_room(101, 1, '2027-01-05', '2027-01-08');
SELECT b.booking_id, g.name, b.room_no, DATEDIFF(b.check_out, b.check_in) * r.nightly_rate AS total
FROM bookings b JOIN guests g USING (guest_id) JOIN rooms r USING (room_no);
