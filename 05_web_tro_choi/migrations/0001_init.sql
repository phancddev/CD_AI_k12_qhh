CREATE TABLE teachers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,      -- PBKDF2-SHA256 (salt:hash) qua Web Crypto API
  created_at INTEGER NOT NULL
);
CREATE TABLE classes (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,        -- VD: 'hoasinh', '12a1-2026' (chỉ [a-z0-9-], 2-32 ký tự)
  name TEXT NOT NULL,               -- VD: 'Lớp 12 Hóa Sinh'
  school_year TEXT NOT NULL,        -- VD: '2026-2027'
  default_play_mode TEXT NOT NULL DEFAULT 'group', -- 'individual' | 'group'
  created_at INTEGER NOT NULL
);
CREATE TABLE lesson_sessions (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  lesson_id TEXT NOT NULL,          -- 'tiet_01' .. 'tiet_12'
  room_code TEXT NOT NULL,          -- 6 ký tự ngẫu nhiên không gây nhầm lẫn, VD: 'K8M4P2'
  mode TEXT NOT NULL,               -- 'phone_qr' | 'projector_direct'
  status TEXT NOT NULL,             -- 'active' | 'completed' | 'auto_closed'
  participant_count INTEGER DEFAULT 0,
  summary_json TEXT,                -- Tổng kết ẩn danh: điểm TB, heatmap, đáp án các vòng, minh chứng
  started_at INTEGER NOT NULL,
  ended_at INTEGER
);
CREATE TABLE active_rooms (
  room_key TEXT PRIMARY KEY,        -- '<slug>:<code6>', VD: 'hoasinh:K8M4P2'
  session_id TEXT NOT NULL REFERENCES lesson_sessions(id) ON DELETE CASCADE,
  do_name TEXT NOT NULL,            -- Định danh Durable Object instance
  expires_at INTEGER NOT NULL
);
CREATE INDEX class_owner ON classes(teacher_id);
CREATE INDEX class_history ON lesson_sessions(class_id, started_at);
