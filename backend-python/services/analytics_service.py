"""
Core analytics logic: department/batch trends, growth prediction,
and CSV report generation for the Alumni Data Management Platform.
"""
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from db import fetch_all


def get_alumni_dataframe():
    rows = fetch_all("""
        SELECT full_name, register_number, department, batch_year,
               email, phone_number, current_company, job_role, location, created_at
        FROM alumni
    """)
    return pd.DataFrame(rows)


def department_distribution():
    df = get_alumni_dataframe()
    if df.empty:
        return {}
    return df["department"].value_counts().to_dict()


def batch_distribution():
    df = get_alumni_dataframe()
    if df.empty:
        return {}
    return df["batch_year"].value_counts().sort_index().to_dict()


def top_locations(limit=10):
    df = get_alumni_dataframe()
    if df.empty:
        return {}
    return df["location"].value_counts().head(limit).to_dict()


def top_companies(limit=10):
    df = get_alumni_dataframe()
    if df.empty:
        return {}
    return df["current_company"].value_counts().head(limit).to_dict()


def batch_trend_prediction(years_ahead=3):
    """
    Simple linear regression on batch_year -> alumni_count
    to predict expected registrations for upcoming years.
    """
    df = get_alumni_dataframe()
    if df.empty or df["batch_year"].nunique() < 2:
        return {"error": "Not enough data to generate a prediction"}

    counts = df.groupby("batch_year").size().reset_index(name="count")
    X = counts["batch_year"].values.reshape(-1, 1)
    y = counts["count"].values

    model = LinearRegression()
    model.fit(X, y)

    last_year = int(counts["batch_year"].max())
    future_years = np.array([last_year + i for i in range(1, years_ahead + 1)]).reshape(-1, 1)
    predictions = model.predict(future_years)

    return {
        "historical": counts.to_dict(orient="records"),
        "predicted": [
            {"batch_year": int(yr[0]), "predicted_count": max(0, round(float(p)))}
            for yr, p in zip(future_years, predictions)
        ]
    }


def full_summary_report():
    df = get_alumni_dataframe()
    return {
        "total_alumni": int(len(df)),
        "department_distribution": department_distribution(),
        "batch_distribution": batch_distribution(),
        "top_locations": top_locations(),
        "top_companies": top_companies(),
        "unique_departments": int(df["department"].nunique()) if not df.empty else 0,
        "unique_locations": int(df["location"].nunique()) if not df.empty else 0,
    }


def export_csv_report(filepath="alumni_report.csv"):
    df = get_alumni_dataframe()
    df.to_csv(filepath, index=False)
    return filepath
