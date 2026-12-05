# Orvella Global Sales Dashboard — Design Phase

## 1. Project and client

### Client title

**Orvella Global Sales Dashboard** — a fictional multi-country retail company dashboard for senior management and sales analysts.

### Client information supplied

The supplied file is `data/sales_data.csv`. It contains 5,000 rows and these fields:

- Order ID, order date, customer name
- City and country
- Sales channel
- Product category and product name
- Quantity, unit price, discount percentage
- Revenue, cost and profit
- Payment method and customer rating

The file has 13 country values, 20 city-country location pairs, 25 product names and 5 categories. The covered dates are January 1, 2023 through June 19, 2025. Each Order_ID in the supplied file is unique.

### Data limitations and assumptions

The CSV does not provide an original source URL or a currency field. The project must describe the file as supplied sample data until its origin is documented; the dashboard calls monetary values “dataset units” and does not claim EGP or USD. It also has City and Country but no Branch_ID/Store_ID. Geographic charts therefore say “country” or “city/country sales location”; treating these as company branches would be an explicit assumption requiring instructor approval. No coordinates are supplied. The 2025 period is incomplete, and Q2 ends June 19.

## 2. Questions the dashboard answers

1. What are total revenue, profit, order count and units sold under the selected filters?
2. How do revenue and profit change month by month?
3. Which quarter and year combination has the highest revenue?
4. Which product categories and products contribute most revenue and profit?
5. Which countries have the most recorded revenue?
6. Is there a visible relationship between discount percentage and profit per order?

## 3. Charts

### KPI cards

- **Type:** Four numeric summary cards: Revenue, Profit, Orders and Units Sold.
- **Color:** Dark text on white cards with teal top borders.
- **Display:** Always visible above the charts; refresh when year, country or category changes.
- **Answers:** How much was sold/earned and how many orders/units are represented by the current selection?
- **Reason:** Large numbers provide quick totals without needing to interpret a chart.

### Monthly Revenue and Profit

- **Type:** Two-series line chart.
- **Axes:** X = month (`YYYY-MM`); Y = amount in dataset units.
- **Colors/legend:** Teal for Revenue and gold for Profit; legend names both lines.
- **Display:** Always visible; follows the shared filters.
- **Answers:** How do revenue and profit vary over time?
- **Reason:** A line chart makes chronological movement and turning points easy to see.

### Revenue by Quarter

- **Type:** Clustered column chart with one series per year.
- **Axes:** X = Q1–Q4; Y = revenue in dataset units; legend identifies the year.
- **Display:** Always visible; follows the filters.
- **Answers:** Which quarter has higher revenue, and do quarterly patterns differ by year?
- **Reason:** Columns make a small number of quarter values easy to compare. The chart should visibly note that 2025 is partial.

### Revenue and Profit by Category

- **Type:** Grouped column chart.
- **Axes:** X = product category; Y = amount in dataset units.
- **Colors/legend:** Teal = Revenue; gold = Profit.
- **Display:** Always visible; follows the filters.
- **Answers:** Which categories contribute most revenue and profit?
- **Reason:** Side-by-side columns allow direct category comparisons between the two measures.

### Revenue by Country

- **Type:** Column chart sorted by revenue descending.
- **Axes:** X = country; Y = revenue in dataset units.
- **Display:** Always visible; follows year and category filters.
- **Answers:** Which countries have higher recorded sales?
- **Reason:** Columns compare country totals clearly. The CSV has no coordinates or confirmed branch table, so this is a country comparison rather than a branch map.

### Top 10 Products by Revenue

- **Type:** Column chart, highest revenue first.
- **Axes:** X = product; Y = revenue in dataset units.
- **Display:** Always visible; follows all filters.
- **Answers:** Which products generate the most revenue?
- **Reason:** Ranking columns makes relative size and order straightforward to compare.

### Discount and Profit by Order

- **Type:** Scatter plot; each point represents one order.
- **Axes:** X = discount percentage (stored as a decimal fraction); Y = profit in dataset units.
- **Tooltip:** Product name, discount and profit.
- **Display:** Always visible; follows the shared filters.
- **Answers:** How are discounts distributed against profit? Do higher discounts appear alongside lower or negative profit?
- **Reason:** A scatter plot shows the relationship between two numeric variables and highlights clusters or unusual orders. Association alone does not prove that discounts caused profit changes.

## 4. Layout rationale

The title and filters share the top bar so users understand the dashboard and can change the view before reading the charts. KPI cards sit immediately below as the high-level summary. The wider monthly trend and discount analysis receive more horizontal room because they contain more points; comparison charts use a two-column grid. A data note stays below the chart area to make the unknown currency, source and location interpretation visible without obscuring chart labels.

### Possible design criticisms

- Six charts may feel busy on small screens; the responsive layout stacks them vertically, but users may need to scroll.
- Country names may crowd the axis. A horizontal bar chart is a reasonable next layout improvement if labels become difficult to read.
- No map is included because this CSV has no coordinates or confirmed branches.
- The unspecified currency limits interpretation of monetary totals across countries.
- The scatter plot can become dense with 5,000 observations; a transparency setting or selected filter helps, and the dashboard does not claim causation.
- 2025 quarter comparisons are incomplete, so they must not be interpreted as full-year performance.

## 5. Implementation outline

`create_db.py` reads the CSV and stores its records in SQLite. `app.py` uses Flask routes to return JSON results from parameterized SQL queries. The HTML page is served by Flask; JavaScript requests the JSON with `fetch` and passes the returned rows to amCharts 5 series with `data.setAll`. The charts use the lab's basic amCharts concepts: root, chart, axes, series, tooltip, legend and data.

## 6. Future work

1. Record the original dataset source, license and currency, then update the dashboard labels.
2. Obtain a branch/store ID and verified coordinates if the project needs branch-level comparison or a map.
3. Add date-range filters and a fair year-to-date comparison.
4. Compare discounts and profit while controlling for product and country; the scatter plot alone is exploratory.
5. Add data validation for missing values, duplicates and inconsistent dates during CSV import.
6. Add a documented refresh process for new CSV files.
