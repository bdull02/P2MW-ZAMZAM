-- ============================================================
-- LOG AI CHATBOT (juga dipakai untuk membatasi jumlah chat AI per jam)
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_chat_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    pertanyaan VARCHAR(1000) NOT NULL,
    jawaban TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ailog_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ailog_user_time ON ai_chat_logs(user_id, created_at);
