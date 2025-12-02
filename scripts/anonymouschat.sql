USE anonymous_chat;
SHOW TABLES;
SHOW CREATE TABLE report;
ALTER TABLE report DROP FOREIGN KEY fk_report_session;
ALTER TABLE report
  ADD CONSTRAINT fk_report_session
  FOREIGN KEY (session_id)
  REFERENCES chat_sessions(id)
  ON DELETE SET NULL;
  ALTER TABLE report DROP FOREIGN KEY fk_report_session;
  DROP TABLE IF EXISTS chat_session;
