import sqlite3
import os
from werkzeug.security import generate_password_hash

def init_db(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with sqlite3.connect(path) as conn:
        cur = conn.cursor()
        cur.execute('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL)')
        cur.execute('SELECT id FROM users WHERE email=?', ('demo@example.com',))
        if not cur.fetchone():
            cur.execute('INSERT INTO users(email, password_hash) VALUES(?, ?)', ('demo@example.com', generate_password_hash('demo123')))
        conn.commit()
