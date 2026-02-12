from flask import Blueprint, request, jsonify
import sqlite3
import os
from werkzeug.security import generate_password_hash, check_password_hash

auth_bp = Blueprint('auth', __name__)
db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'database', 'users.db')

def get_conn():
    return sqlite3.connect(db_path)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'invalid_json'}), 400
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        if not email or not password or len(password) < 6:
            return jsonify({'error': 'invalid_credentials'}), 400
        if '@' not in email:
            return jsonify({'error': 'invalid_email'}), 400
        with get_conn() as conn:
            cur = conn.cursor()
            cur.execute('SELECT id FROM users WHERE email=?', (email,))
            if cur.fetchone():
                return jsonify({'error': 'email_exists'}), 409
            cur.execute('INSERT INTO users(email, password_hash) VALUES(?, ?)', (email, generate_password_hash(password)))
            conn.commit()
        return jsonify({'status': 'ok', 'message': 'signup_success'}), 201
    except Exception as e:
        return jsonify({'error': 'server_error', 'detail': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'invalid_json'}), 400
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        if not email or not password:
            return jsonify({'error': 'missing_credentials'}), 400
        with get_conn() as conn:
            cur = conn.cursor()
            cur.execute('SELECT password_hash FROM users WHERE email=?', (email,))
            row = cur.fetchone()
            if not row or not check_password_hash(row[0], password):
                return jsonify({'error': 'invalid_credentials'}), 401
        return jsonify({'status': 'ok', 'message': 'login_success'}), 200
    except Exception as e:
        return jsonify({'error': 'server_error', 'detail': str(e)}), 500
