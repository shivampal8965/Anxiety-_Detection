import os
from waitress import serve
from app import create_app

def main():
    app = create_app()
    host = os.getenv('HOST', '0.0.0.0')
    port = int(os.getenv('PORT', '5000'))
    serve(app, host=host, port=port)

if __name__ == '__main__':
    main()
