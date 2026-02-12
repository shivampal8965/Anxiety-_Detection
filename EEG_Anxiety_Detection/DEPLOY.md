Deployment instructions

Docker (recommended for quick local deployment):

1. Build and run with docker-compose:

```bash
docker compose up --build -d
```

2. The backend will be available at `http://localhost:5000` and serves the frontend static pages (`/dashboard.html`, `/face`, `/voice`).

Production notes:
- Use a production WSGI server (Waitress/Gunicorn) instead of the Flask development server.
- Add environment variables for secrets and configure HTTPS with a reverse proxy.

Screenshots:
- This repo includes a small helper to save API JSON responses: `tests/save_responses.py`.
- To capture screenshots of the rendered pages, run a headless browser locally (Playwright or Puppeteer). Example using Playwright (install required):

```bash
pip install playwright
playwright install
python tools/screenshot_pages.py
```

The `tools/screenshot_pages.py` script (not included) should open `/dashboard.html`, `/face`, `/voice` and save PNGs.
