#!/usr/bin/env python3
"""
Simple HTTP server for ProximityCB web frontend
Serves the static HTML/JS/CSS files for development
"""

import http.server
import socketserver
import webbrowser
import threading
import time
import os

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def end_headers(self):
        # Add CORS headers for API calls
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

def open_browser():
    """Open browser after a short delay"""
    time.sleep(1)
    webbrowser.open(f'http://localhost:{PORT}')

if __name__ == "__main__":
    # Change to the frontend directory
    os.chdir(DIRECTORY)
    
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"🌐 ProximityCB Web Frontend")
        print(f"📂 Serving files from: {DIRECTORY}")
        print(f"🔗 Frontend URL: http://localhost:{PORT}")
        print(f"🔗 API URL: http://localhost:5000")
        print(f"📚 API Docs: http://localhost:5000/swagger")
        print(f"")
        print(f"💡 Make sure your API is running on port 5000!")
        print(f"⏹️  Press Ctrl+C to stop the server")
        print(f"")
        
        # Open browser in background
        browser_thread = threading.Thread(target=open_browser)
        browser_thread.daemon = True
        browser_thread.start()
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print(f"\n🛑 Shutting down web server...")
            httpd.shutdown()