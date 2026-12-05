import csv
import os
import sqlite3


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_FILE = os.path.join(BASE_DIR, "data", "sales_data.csv")
DB_FILE = os.path.join(BASE_DIR, "sales.db")

connection = sqlite3.connect(DB_FILE)
cursor = connection.cursor()
cursor.executescript("""
DROP TABLE IF EXISTS sales;

CREATE TABLE sales (
    order_id TEXT PRIMARY KEY,
    order_date TEXT NOT NULL,
    customer_name TEXT,
    city TEXT,
    country TEXT,
    sales_channel TEXT,
    product_category TEXT,
    product_name TEXT,
    quantity INTEGER,
    unit_price REAL,
    discount_percent REAL,
    revenue REAL,
    cost REAL,
    profit REAL,
    payment_method TEXT,
    customer_rating INTEGER
);
CREATE INDEX ix_sales_date ON sales(order_date);
CREATE INDEX ix_sales_country ON sales(country);
CREATE INDEX ix_sales_category ON sales(product_category);
""")

with open(CSV_FILE, newline="", encoding="utf-8-sig") as source:
    reader = csv.DictReader(source)
    for row in reader:
        cursor.execute("""
            INSERT INTO sales VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            row["Order_ID"], row["Order_Date"], row["Customer_Name"], row["City"],
            row["Country"], row["Sales_Channel"], row["Product_Category"],
            row["Product_Name"], int(row["Quantity"]), float(row["Unit_Price"]),
            float(row["Discount_Percent"]), float(row["Revenue"]), float(row["Cost"]),
            float(row["Profit"]), row["Payment_Method"], int(row["Customer_Rating"])
        ))

connection.commit()
print("Database created from data/sales_data.csv")
connection.close()
