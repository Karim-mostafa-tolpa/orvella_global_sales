import os
import sqlite3
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(BASE_DIR, "sales.db")


def get_connection():
    connection = sqlite3.connect(DB_FILE)
    connection.row_factory = sqlite3.Row
    return connection


def get_filters():
    return {
        "year": request.args.get("year", "all"),
        "country": request.args.get("country", "all"),
        "category": request.args.get("category", "all"),
    }


def make_where(filters):
    conditions = []
    values = []
    if filters["year"] != "all":
        conditions.append("strftime('%Y', order_date) = ?")
        values.append(filters["year"])
    if filters["country"] != "all":
        conditions.append("country = ?")
        values.append(filters["country"])
    if filters["category"] != "all":
        conditions.append("product_category = ?")
        values.append(filters["category"])
    where = " WHERE " + " AND ".join(conditions) if conditions else ""
    return where, values


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/filters")
def filters():
    connection = get_connection()
    years = [row[0] for row in connection.execute("SELECT DISTINCT strftime('%Y', order_date) FROM sales ORDER BY 1")]
    countries = [row[0] for row in connection.execute("SELECT DISTINCT country FROM sales ORDER BY country")]
    categories = [row[0] for row in connection.execute("SELECT DISTINCT product_category FROM sales ORDER BY product_category")]
    connection.close()
    return jsonify({"years": years, "countries": countries, "categories": categories})


@app.route("/api/kpis")
def kpis():
    where, values = make_where(get_filters())
    connection = get_connection()
    row = connection.execute(
        "SELECT COALESCE(SUM(revenue), 0) AS revenue, "
        "COALESCE(SUM(profit), 0) AS profit, "
        "COUNT(DISTINCT order_id) AS orders, COALESCE(SUM(quantity), 0) AS units "
        "FROM sales" + where, values
    ).fetchone()
    connection.close()
    return jsonify({key: round(row[key], 2) for key in ("revenue", "profit", "orders", "units")})


@app.route("/api/monthly")
def monthly():
    where, values = make_where(get_filters())
    connection = get_connection()
    rows = connection.execute(
        "SELECT strftime('%Y-%m', order_date) AS month, SUM(revenue) AS revenue, "
        "SUM(profit) AS profit FROM sales" + where + " GROUP BY month ORDER BY month", values
    ).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/quarterly")
def quarterly():
    where, values = make_where(get_filters())
    connection = get_connection()
    rows = connection.execute(
        "SELECT strftime('%Y', order_date) AS year, "
        "'Q' || ((CAST(strftime('%m', order_date) AS INTEGER) - 1) / 3 + 1) AS quarter, "
        "SUM(revenue) AS revenue FROM sales" + where +
        " GROUP BY year, quarter ORDER BY year, quarter", values
    ).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/by-category")
def by_category():
    where, values = make_where(get_filters())
    connection = get_connection()
    rows = connection.execute(
        "SELECT product_category AS category, SUM(revenue) AS revenue, SUM(profit) AS profit "
        "FROM sales" + where + " GROUP BY product_category ORDER BY revenue DESC", values
    ).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/by-country")
def by_country():
    where, values = make_where(get_filters())
    connection = get_connection()
    rows = connection.execute(
        "SELECT country, SUM(revenue) AS revenue FROM sales" + where +
        " GROUP BY country ORDER BY revenue DESC", values
    ).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/top-products")
def top_products():
    where, values = make_where(get_filters())
    connection = get_connection()
    rows = connection.execute(
        "SELECT product_name AS product, SUM(revenue) AS revenue FROM sales" + where +
        " GROUP BY product_name ORDER BY revenue DESC LIMIT 10", values
    ).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/discount-profit")
def discount_profit():
    where, values = make_where(get_filters())
    connection = get_connection()
    rows = connection.execute(
        "SELECT discount_percent AS discount, profit, product_name AS product "
        "FROM sales" + where + " ORDER BY order_date", values
    ).fetchall()
    connection.close()
    return jsonify([dict(row) for row in rows])


if __name__ == "__main__":
    app.run(debug=True, port=7000)
