from django.http import HttpResponse, JsonResponse
from api.models import Device, RepairGuide, DeviceCategory, Manufacturer
from api.gemini_service import get_gemini_api_key


def root_landing_view(request):
    """
    Landing page for FixMate backend root URL (http://127.0.0.1:8000/).
    Distinguishes JSON consumers from browser requests and guides users to
    the frontend 3D Studio application running on http://localhost:5173/.
    """
    accept_header = request.META.get('HTTP_ACCEPT', '')
    format_param = request.GET.get('format', '')

    device_count = Device.objects.count()
    guide_count = RepairGuide.objects.count()
    category_count = DeviceCategory.objects.count()
    manufacturer_count = Manufacturer.objects.count()
    ai_configured = bool(get_gemini_api_key())

    api_metadata = {
        "app": "FixMate Universal Hardware & Repair Ecosystem",
        "service": "Django REST Framework Backend",
        "version": "1.0.0",
        "status": "HEALTHY_ONLINE",
        "frontend_url": "http://localhost:5173/",
        "stats": {
            "devices": device_count,
            "repair_guides": guide_count,
            "categories": category_count,
            "manufacturers": manufacturer_count,
            "ai_configured": ai_configured,
        },
        "endpoints": {
            "health": "/api/health/",
            "frontend_studio": "http://localhost:5173/",
            "django_admin": "/admin/",
            "api_root": "/api/",
            "devices": "/api/devices/",
            "profiles": "/api/profiles/",
            "categories": "/api/categories/",
            "manufacturers": "/api/manufacturers/",
            "repair_guides": "/api/repair-guides/",
            "user_repairs": "/api/user-repairs/",
            "bookmarks": "/api/bookmarks/",
            "diagnostic_tests": "/api/diagnostic-tests/",
            "diagnoses": "/api/diagnoses/",
            "repair_cases": "/api/repair-cases/",
            "ai_diagnose": "/api/ai/diagnose/",
            "ai_chat_stream": "/api/ai/chat/stream/",
            "ai_visual_inspect": "/api/ai/visual-inspect/",
            "universal_search": "/api/search/",
            "admin_import": "/api/admin/import/"
        }
    }

    if format_param == 'json' or ('application/json' in accept_header and 'text/html' not in accept_header):
        return JsonResponse(api_metadata, json_dumps_params={'indent': 2})

    html_content = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FixMate Core API &mdash; Universal 3D Hardware Ecosystem</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-base: #07090e;
            --bg-surface: #0e131f;
            --bg-card: #141c2e;
            --border-dim: #1f293d;
            --border-bright: #2d3b55;
            --accent-blue: #3b82f6;
            --accent-cyan: #06b6d4;
            --accent-emerald: #10b981;
            --accent-amber: #f59e0b;
            --text-primary: #f8fafc;
            --text-secondary: #94a3b8;
            --text-muted: #64748b;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            background-color: var(--bg-base);
            color: var(--text-primary);
            font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            line-height: 1.5;
            padding: 2rem 1.5rem;
            position: relative;
            overflow-x: hidden;
        }

        body::before {
            content: '';
            position: fixed;
            top: -200px;
            left: 50%;
            transform: translateX(-50%);
            width: 800px;
            height: 400px;
            background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(6, 182, 212, 0.05) 50%, transparent 70%);
            z-index: 0;
            pointer-events: none;
        }

        .container {
            max-width: 960px;
            margin: 0 auto;
            width: 100%;
            position: relative;
            z-index: 1;
        }

        /* Header Bar */
        .brand-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 2.5rem;
            padding-bottom: 1.5rem;
            border-bottom: 1px solid var(--border-dim);
            flex-wrap: wrap;
            gap: 1rem;
        }

        .brand-identity {
            display: flex;
            align-items: center;
            gap: 1rem;
        }

        .logo-badge {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 1.25rem;
            color: white;
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.35);
        }

        .brand-title h1 {
            font-size: 1.4rem;
            font-weight: 700;
            letter-spacing: -0.02em;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .brand-title .badge {
            font-size: 0.65rem;
            font-family: 'JetBrains Mono', monospace;
            padding: 0.2rem 0.5rem;
            border-radius: 6px;
            background: rgba(59, 130, 246, 0.15);
            border: 1px solid rgba(59, 130, 246, 0.3);
            color: #93c5fd;
            text-transform: uppercase;
        }

        .status-pill {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.4rem 0.85rem;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-family: 'JetBrains Mono', monospace;
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #6ee7b7;
        }

        .status-indicator {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: var(--accent-emerald);
            box-shadow: 0 0 10px var(--accent-emerald);
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(1.2); }
        }

        /* Hero Primary Banner */
        .hero-banner {
            background: linear-gradient(145deg, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.9));
            border: 1px solid var(--border-bright);
            border-radius: 16px;
            padding: 2.25rem 2rem;
            margin-bottom: 2rem;
            box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.5);
            position: relative;
            overflow: hidden;
        }

        .hero-banner::after {
            content: '';
            position: absolute;
            right: 0;
            top: 0;
            bottom: 0;
            width: 300px;
            background: radial-gradient(circle at 100% 50%, rgba(59, 130, 246, 0.12), transparent 70%);
            pointer-events: none;
        }

        .hero-banner h2 {
            font-size: 1.5rem;
            font-weight: 700;
            margin-bottom: 0.75rem;
            color: #ffffff;
        }

        .hero-banner p {
            color: var(--text-secondary);
            font-size: 0.95rem;
            max-width: 640px;
            margin-bottom: 1.75rem;
        }

        .cta-group {
            display: flex;
            align-items: center;
            gap: 1rem;
            flex-wrap: wrap;
        }

        .btn-primary {
            display: inline-flex;
            align-items: center;
            gap: 0.65rem;
            background: linear-gradient(135deg, #2563eb, #1d4ed8);
            color: white;
            padding: 0.85rem 1.6rem;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.95rem;
            text-decoration: none;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 4px 15px rgba(37, 99, 235, 0.35);
        }

        .btn-primary:hover {
            background: linear-gradient(135deg, #3b82f6, #2563eb);
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(37, 99, 235, 0.5);
        }

        .btn-secondary {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: var(--bg-surface);
            color: var(--text-primary);
            padding: 0.85rem 1.4rem;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.95rem;
            text-decoration: none;
            border: 1px solid var(--border-dim);
            transition: all 0.2s ease;
        }

        .btn-secondary:hover {
            border-color: var(--border-bright);
            background: var(--bg-card);
            color: white;
        }

        /* Grid of Service Cards */
        .section-label {
            font-size: 0.8rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: var(--text-muted);
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .cards-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 1.25rem;
            margin-bottom: 2rem;
        }

        .card {
            background-color: var(--bg-surface);
            border: 1px solid var(--border-dim);
            border-radius: 12px;
            padding: 1.35rem;
            transition: all 0.2s ease;
            text-decoration: none;
            color: inherit;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }

        .card:hover {
            border-color: var(--accent-blue);
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        }

        .card-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            margin-bottom: 0.75rem;
        }

        .card-icon {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            background: var(--bg-card);
            border: 1px solid var(--border-dim);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.1rem;
        }

        .card-method {
            font-family: 'JetBrains Mono', monospace;
            font-size: 0.7rem;
            padding: 0.15rem 0.4rem;
            border-radius: 4px;
            background: rgba(59, 130, 246, 0.1);
            color: #60a5fa;
            border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .card h3 {
            font-size: 1.05rem;
            font-weight: 600;
            margin-bottom: 0.35rem;
            color: white;
        }

        .card p {
            font-size: 0.85rem;
            color: var(--text-secondary);
            margin-bottom: 1rem;
            flex-grow: 1;
        }

        .card-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 0.75rem;
            font-family: 'JetBrains Mono', monospace;
            color: var(--accent-blue);
            border-top: 1px solid rgba(255, 255, 255, 0.05);
            padding-top: 0.75rem;
        }

        /* Footer */
        footer {
            margin-top: auto;
            padding-top: 2rem;
            border-top: 1px solid var(--border-dim);
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 0.8rem;
            color: var(--text-muted);
            flex-wrap: wrap;
            gap: 1rem;
        }

        .tech-tags {
            display: flex;
            gap: 0.5rem;
            font-family: 'JetBrains Mono', monospace;
            font-size: 0.7rem;
        }

        .tech-tag {
            padding: 0.15rem 0.5rem;
            border-radius: 4px;
            background: var(--bg-surface);
            border: 1px solid var(--border-dim);
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Top Navigation / Identity -->
        <header class="brand-header">
            <div class="brand-identity">
                <div class="logo-badge">FX</div>
                <div class="brand-title">
                    <h1>FixMate Core <span class="badge">API v1.0</span></h1>
                    <p style="font-size: 0.8rem; color: var(--text-muted);">Universal 3D Hardware Intelligence Backend</p>
                </div>
            </div>
            <div class="status-pill">
                <span class="status-indicator"></span>
                <span>DJANGO 5.x &bull; REST API ONLINE</span>
            </div>
        </header>

        <!-- Primary Frontend Call-to-Action -->
        <div class="hero-banner">
            <h2>Looking for the FixMate 3D Studio?</h2>
            <p>
                You are currently connected to the Django REST API backend on port <code>8000</code>.
                The full interactive 3D Web Application, Universal Teardown Kinematic Scrubber, and Device Catalog run on the Vite frontend server.
            </p>
            <div class="cta-group">
                <a href="http://localhost:5173/" class="btn-primary">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    <span>Launch 3D Studio (localhost:5173)</span>
                </a>
                <a href="/api/health/" class="btn-secondary">
                    <span>API Health JSON</span>
                </a>
                <a href="/admin/" class="btn-secondary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 20h9"></path>
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                    <span>Django Administration</span>
                </a>
                <a href="/api/" class="btn-secondary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="16 18 22 12 16 6"></polyline>
                        <polyline points="8 6 2 12 8 18"></polyline>
                    </svg>
                    <span>Browsable API Root</span>
                </a>
            </div>
        </div>

        <!-- Available Backend Endpoints -->
        <div class="section-label">
            <span>REST API Services & Directory</span>
        </div>

        <div class="cards-grid">
            <a href="/api/devices/" class="card">
                <div>
                    <div class="card-header">
                        <div class="card-icon">📱</div>
                        <span class="card-method">GET /api/devices/</span>
                    </div>
                    <h3>Device Catalog (Live SQLite DB)</h3>
                    <p>Access verified multi-category consumer hardware profiles, specifications, and 3D kinematic records.</p>
                </div>
                <div class="card-footer">
                    <span>Explore Devices</span>
                    <span>&rarr;</span>
                </div>
            </a>

            <a href="/api/repair-guides/" class="card">
                <div>
                    <div class="card-header">
                        <div class="card-icon">🛠️</div>
                        <span class="card-method">GET /api/repair-guides/</span>
                    </div>
                    <h3>Interactive Repair Guides</h3>
                    <p>Step-by-step disassembly instructions, fastener torque specs, and tool requirements.</p>
                </div>
                <div class="card-footer">
                    <span>View Guides</span>
                    <span>&rarr;</span>
                </div>
            </a>

            <a href="/api/profiles/" class="card">
                <div>
                    <div class="card-header">
                        <div class="card-icon">🧊</div>
                        <span class="card-method">GET /api/profiles/</span>
                    </div>
                    <h3>3D Teardown Profiles</h3>
                    <p>Subsystem bounding boxes, explosion vectors, and kinematic layer configurations.</p>
                </div>
                <div class="card-footer">
                    <span>Inspect Profiles</span>
                    <span>&rarr;</span>
                </div>
            </a>

            <a href="/api/ai/diagnose/" class="card">
                <div>
                    <div class="card-header">
                        <div class="card-icon">🧠</div>
                        <span class="card-method">POST /api/ai/diagnose/</span>
                    </div>
                    <h3>AI Fault Diagnostics</h3>
                    <p>Multi-modal neural symptom analyzer with component failure probability ranking.</p>
                </div>
                <div class="card-footer">
                    <span>Test Neural Endpoint</span>
                    <span>&rarr;</span>
                </div>
            </a>

            <a href="/admin/" class="card">
                <div>
                    <div class="card-header">
                        <div class="card-icon">⚙️</div>
                        <span class="card-method">/admin/</span>
                    </div>
                    <h3>Admin Control Center</h3>
                    <p>Manage hardware databases, user repair logs, diagnostic cases, and bulk device imports.</p>
                </div>
                <div class="card-footer">
                    <span>Open Admin Panel</span>
                    <span>&rarr;</span>
                </div>
            </a>

            <a href="/api/search/?q=screen" class="card">
                <div>
                    <div class="card-header">
                        <div class="card-icon">🔍</div>
                        <span class="card-method">GET /api/search/</span>
                    </div>
                    <h3>Universal Search</h3>
                    <p>Instant search across devices, repair steps, symptoms, and hardware components.</p>
                </div>
                <div class="card-footer">
                    <span>Run Query</span>
                    <span>&rarr;</span>
                </div>
            </a>
        </div>

        <footer>
            <div>
                &copy; 2026 FixMate Universal Hardware Intelligence System.
            </div>
            <div class="tech-tags">
                <span class="tech-tag">Django 5.x</span>
                <span class="tech-tag">DRF</span>
                <span class="tech-tag">SQLite / Postgres</span>
                <span class="tech-tag">Vite React 18</span>
            </div>
        </footer>
    </div>
</body>
</html>
"""
    return HttpResponse(html_content, content_type='text/html; charset=utf-8')
