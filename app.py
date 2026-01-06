"""
FocusFlow - Pomodoro Productivity Timer
A profitable web application with ethical monetization
"""

from flask import Flask, render_template, jsonify, request, send_from_directory
from datetime import datetime
import json
import os
import logging

app = Flask(__name__)

# Configure logging for analytics/profit tracking
LOG_DIR = os.path.join(os.path.dirname(__file__), 'logs')
os.makedirs(LOG_DIR, exist_ok=True)

logging.basicConfig(
    filename=os.path.join(LOG_DIR, 'analytics.log'),
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

# Revenue tracking
REVENUE_FILE = os.path.join(LOG_DIR, 'revenue_report.json')

def load_revenue():
    if os.path.exists(REVENUE_FILE):
        with open(REVENUE_FILE, 'r') as f:
            return json.load(f)
    return {
        "total_ad_impressions": 0,
        "total_affiliate_clicks": 0,
        "total_donation_clicks": 0,
        "estimated_revenue_cents": 0,
        "sessions": 0,
        "pomodoros_completed": 0
    }

def save_revenue(data):
    with open(REVENUE_FILE, 'w') as f:
        json.dump(data, f, indent=2)

@app.route('/')
def index():
    # Track session and ad impression
    revenue = load_revenue()
    revenue["sessions"] += 1
    revenue["total_ad_impressions"] += 2  # 2 ad slots per page
    # Estimated CPM of $1 = 0.1 cents per impression
    revenue["estimated_revenue_cents"] += 0.2
    save_revenue(revenue)
    logging.info(f"New session started - Total sessions: {revenue['sessions']}")
    return render_template('index.html')

@app.route('/track/affiliate/<link_id>')
def track_affiliate(link_id):
    """Track affiliate link clicks - estimated 3% conversion, $0.50 avg commission"""
    revenue = load_revenue()
    revenue["total_affiliate_clicks"] += 1
    # Estimated: 3% conversion * $0.50 = 1.5 cents per click average
    revenue["estimated_revenue_cents"] += 1.5
    save_revenue(revenue)
    logging.info(f"Affiliate click: {link_id}")

    # Affiliate links mapping
    affiliate_links = {
        "book1": "https://www.amazon.com/dp/B00X47ZVXM?tag=focusflow-20",  # Deep Work
        "book2": "https://www.amazon.com/dp/B01HSMRWNU?tag=focusflow-20",  # Atomic Habits
        "book3": "https://www.amazon.com/dp/B004LRPQIO?tag=focusflow-20",  # Getting Things Done
        "timer": "https://www.amazon.com/dp/B08P3SLWPF?tag=focusflow-20",  # Physical timer
        "headphones": "https://www.amazon.com/dp/B0C8PSMPTH?tag=focusflow-20"  # Focus headphones
    }

    redirect_url = affiliate_links.get(link_id, "https://www.amazon.com?tag=focusflow-20")
    return jsonify({"redirect": redirect_url, "tracked": True})

@app.route('/track/donation')
def track_donation():
    """Track donation button clicks"""
    revenue = load_revenue()
    revenue["total_donation_clicks"] += 1
    # Estimated: 1% of clicks result in $3 donation = 3 cents per click
    revenue["estimated_revenue_cents"] += 3
    save_revenue(revenue)
    logging.info("Donation button clicked")
    return jsonify({"redirect": "https://ko-fi.com/focusflow", "tracked": True})

@app.route('/track/pomodoro')
def track_pomodoro():
    """Track completed pomodoros for engagement metrics"""
    revenue = load_revenue()
    revenue["pomodoros_completed"] += 1
    save_revenue(revenue)
    logging.info(f"Pomodoro completed - Total: {revenue['pomodoros_completed']}")
    return jsonify({"success": True})

@app.route('/track/ad-click')
def track_ad_click():
    """Track ad clicks - estimated $0.10 per click"""
    revenue = load_revenue()
    revenue["estimated_revenue_cents"] += 10  # 10 cents per ad click
    save_revenue(revenue)
    logging.info("Ad clicked")
    return jsonify({"success": True})

@app.route('/revenue-report')
def revenue_report():
    """Generate profit report"""
    revenue = load_revenue()
    revenue["report_generated"] = datetime.now().isoformat()
    revenue["estimated_revenue_dollars"] = round(revenue["estimated_revenue_cents"] / 100, 2)
    return jsonify(revenue)

@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

@app.route('/health')
def health():
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

if __name__ == '__main__':
    print("=" * 60)
    print("FocusFlow - Pomodoro Productivity Timer")
    print("=" * 60)
    print("\nStarting server...")
    print("Access the app at: http://localhost:5000")
    print("View revenue report at: http://localhost:5000/revenue-report")
    print("\nPress Ctrl+C to stop the server")
    print("=" * 60)
    app.run(host='0.0.0.0', port=5000, debug=False)
