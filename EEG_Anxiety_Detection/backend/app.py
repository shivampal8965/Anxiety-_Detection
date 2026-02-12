from flask import Flask, send_from_directory
from flask_cors import CORS
import os
from utils.helpers import init_db

def create_app():
    static_dir = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'public')
    app = Flask(__name__, static_folder=static_dir, static_url_path='')
    app.config.from_object('config.Config')
    CORS(app)
    try:
        init_db(os.path.join(os.path.dirname(__file__), 'database', 'users.db'))
    except Exception as e:
        print(f'Database initialization failed: {e}')
    try:
        from routes.auth import auth_bp
        from routes.predict import predict_bp
        app.register_blueprint(auth_bp, url_prefix='/api/auth')
        app.register_blueprint(predict_bp, url_prefix='/api/predict')
    except Exception as e:
        # Log but do not abort app startup — allow server to run
        print(f'Blueprint registration failed: {e}')

    # Root route - serve dashboard
    @app.route('/')
    def serve_root():
        try:
            return send_from_directory(app.static_folder, 'dashboard.html')
        except Exception:
            return ('Not Found', 404)

    # Serve legacy single-page routes if present
    @app.route('/face')
    def serve_face():
        try:
            return send_from_directory(app.static_folder, 'face.html')
        except Exception:
            return ('Not Found', 404)

    @app.route('/voice')
    def serve_voice():
        try:
            return send_from_directory(app.static_folder, 'voice.html')
        except Exception:
            return ('Not Found', 404)

    # Fallback for single-file static files
    @app.route('/<path:path>')
    def serve_static(path):
        try:
            return send_from_directory(app.static_folder, path)
        except Exception:
            return ('Not Found', 404)
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', '5000')), debug=False, use_reloader=False)
