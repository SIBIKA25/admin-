"""
Alumni Data Management Platform - Python Analytics Microservice
Run with:  python app.py   (listens on http://localhost:5000)

This service is consulted by the Spring Boot backend (or directly by the
frontend) for heavier data-science tasks: trend analysis, predictive
insights, and CSV report generation, which are more naturally expressed
in Python/pandas/scikit-learn than in Java.
"""
from flask import Flask, jsonify, send_file, request
from flask_cors import CORS
from services import analytics_service as analytics

app = Flask(__name__)
CORS(app)  # allow calls from the Spring Boot backend / frontend


@app.route("/api/analytics/health", methods=["GET"])
def health():
    return jsonify({"status": "UP", "service": "python-analytics"})


@app.route("/api/analytics/summary", methods=["GET"])
def summary():
    try:
        return jsonify(analytics.full_summary_report())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/analytics/department-distribution", methods=["GET"])
def department_distribution():
    return jsonify(analytics.department_distribution())


@app.route("/api/analytics/batch-distribution", methods=["GET"])
def batch_distribution():
    return jsonify(analytics.batch_distribution())


@app.route("/api/analytics/top-locations", methods=["GET"])
def top_locations():
    limit = int(request.args.get("limit", 10))
    return jsonify(analytics.top_locations(limit))


@app.route("/api/analytics/top-companies", methods=["GET"])
def top_companies():
    limit = int(request.args.get("limit", 10))
    return jsonify(analytics.top_companies(limit))


@app.route("/api/analytics/predict-trend", methods=["GET"])
def predict_trend():
    years_ahead = int(request.args.get("years", 3))
    return jsonify(analytics.batch_trend_prediction(years_ahead))


@app.route("/api/analytics/export-report", methods=["GET"])
def export_report():
    try:
        path = analytics.export_csv_report("/tmp/alumni_report.csv")
        return send_file(path, as_attachment=True, download_name="alumni_report.csv")
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
