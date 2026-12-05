var filters = { year: "all", country: "all", category: "all" };
var roots = [];
var palette = [0x218C8D, 0xE09F3E, 0x5B6C8F, 0xC75C5C, 0x74A57F];

function makeUrl(path) {
  var query = new URLSearchParams(filters);
  return "/api/" + path + "?" + query.toString();
}

function getData(path) {
  return fetch(makeUrl(path)).then(function (response) {
    if (!response.ok) { throw new Error("The server returned " + response.status); }
    return response.json();
  });
}

function numberText(value) {
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function addOptions(id, items, firstLabel) {
  var select = document.getElementById(id);
  for (var i = 0; i < items.length; i++) {
    var option = document.createElement("option");
    option.value = items[i];
    option.textContent = items[i];
    select.appendChild(option);
  }
}

function showKpis(data) {
  var area = document.getElementById("kpis");
  area.innerHTML = "" +
    '<div class="kpi"><span>Total Revenue · dataset units</span><strong>' + numberText(data.revenue) + '</strong></div>' +
    '<div class="kpi"><span>Total Profit · dataset units</span><strong>' + numberText(data.profit) + '</strong></div>' +
    '<div class="kpi"><span>Orders</span><strong>' + numberText(data.orders) + '</strong></div>' +
    '<div class="kpi"><span>Units Sold</span><strong>' + numberText(data.units) + '</strong></div>';
}

function newChart(id) {
  var root = am5.Root.new(id);
  root.setThemes([am5themes_Animated.new(root)]);
  roots.push(root);
  return root;
}

function addLegend(chart, root) {
  var legend = chart.children.push(am5.Legend.new(root, { centerX: am5.p50, x: am5.p50 }));
  legend.data.setAll(chart.series.values);
}

function drawMonthly(rows) {
  var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var chartRows = [];
  for (var i = 0; i < rows.length; i++) {
    var row = Object.assign({}, rows[i]);
    var monthNumber = Number(row.month.substring(5)) - 1;
    row.label = monthNames[monthNumber] + " '" + row.month.substring(2, 4);
    chartRows.push(row);
  }
  var root = newChart("monthly-chart");
  var chart = root.container.children.push(am5xy.XYChart.new(root, {}));
  var xAxis = chart.xAxes.push(am5xy.CategoryAxis.new(root, {
    categoryField: "label", renderer: am5xy.AxisRendererX.new(root, { minGridDistance: 48 })
  }));
  var yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0, renderer: am5xy.AxisRendererY.new(root, {})
  }));
  xAxis.data.setAll(chartRows);
  var revenueLine = chart.series.push(am5xy.LineSeries.new(root, {
    name: "Revenue", xAxis: xAxis, yAxis: yAxis,
    categoryXField: "label", valueYField: "revenue",
    tooltip: am5.Tooltip.new(root, { labelText: "Revenue: {valueY}" })
  }));
  var profitLine = chart.series.push(am5xy.LineSeries.new(root, {
    name: "Profit", xAxis: xAxis, yAxis: yAxis,
    categoryXField: "label", valueYField: "profit",
    tooltip: am5.Tooltip.new(root, { labelText: "Profit: {valueY}" })
  }));
  revenueLine.set("stroke", am5.color(palette[0]));
  profitLine.set("stroke", am5.color(palette[1]));
  revenueLine.strokes.template.set("strokeWidth", 3);
  profitLine.strokes.template.set("strokeWidth", 3);
  revenueLine.data.setAll(chartRows);
  profitLine.data.setAll(chartRows);
  chart.set("cursor", am5xy.XYCursor.new(root, {}));
  addLegend(chart, root);
}

function drawQuarterly(rows) {
  var root = newChart("quarterly-chart");
  var chart = root.container.children.push(am5xy.XYChart.new(root, {}));
  var quarters = [{ quarter: "Q1" }, { quarter: "Q2" }, { quarter: "Q3" }, { quarter: "Q4" }];
  var xAxis = chart.xAxes.push(am5xy.CategoryAxis.new(root, {
    categoryField: "quarter", renderer: am5xy.AxisRendererX.new(root, {})
  }));
  var yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0, renderer: am5xy.AxisRendererY.new(root, {})
  }));
  xAxis.data.setAll(quarters);
  var years = [];
  for (var i = 0; i < rows.length; i++) {
    if (years.indexOf(rows[i].year) === -1) { years.push(rows[i].year); }
  }
  for (var j = 0; j < years.length; j++) {
    var year = years[j];
    var series = chart.series.push(am5xy.ColumnSeries.new(root, {
      name: year, xAxis: xAxis, yAxis: yAxis,
      categoryXField: "quarter", valueYField: "revenue",
      tooltip: am5.Tooltip.new(root, { labelText: year + " {categoryX}: {valueY}" })
    }));
    series.data.setAll(rows.filter(function (row) { return row.year === year; }));
  }
  addLegend(chart, root);
}

function drawColumns(id, rows, categoryField, seriesFields) {
  var root = newChart(id);
  var chart = root.container.children.push(am5xy.XYChart.new(root, {}));
  var xAxis = chart.xAxes.push(am5xy.CategoryAxis.new(root, {
    categoryField: categoryField, renderer: am5xy.AxisRendererX.new(root, { minGridDistance: 25 })
  }));
  var yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0, renderer: am5xy.AxisRendererY.new(root, {})
  }));
  xAxis.data.setAll(rows);
  for (var i = 0; i < seriesFields.length; i++) {
    var field = seriesFields[i];
    var series = chart.series.push(am5xy.ColumnSeries.new(root, {
      name: field.label, xAxis: xAxis, yAxis: yAxis,
      categoryXField: categoryField, valueYField: field.name,
      tooltip: am5.Tooltip.new(root, { labelText: field.label + ": {valueY}" })
    }));
    series.set("fill", am5.color(field.color));
    series.set("stroke", am5.color(field.color));
    series.data.setAll(rows);
  }
  if (seriesFields.length > 1) { addLegend(chart, root); }
}

function drawScatter(rows) {
  var root = newChart("discount-chart");
  var chart = root.container.children.push(am5xy.XYChart.new(root, {}));
  var xAxis = chart.xAxes.push(am5xy.ValueAxis.new(root, { min: 0, max: 1, renderer: am5xy.AxisRendererX.new(root, {}) }));
  var yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, { renderer: am5xy.AxisRendererY.new(root, {}) }));
  var series = chart.series.push(am5xy.LineSeries.new(root, {
    xAxis: xAxis, yAxis: yAxis, valueXField: "discount", valueYField: "profit",
    tooltip: am5.Tooltip.new(root, { labelText: "{product}\nDiscount: {valueX}\nProfit: {valueY}" })
  }));
  series.strokes.template.set("visible", false);
  series.bullets.push(function () {
    return am5.Bullet.new(root, { sprite: am5.Circle.new(root, { radius: 3, fill: am5.color(palette[2]), fillOpacity: 0.55 }) });
  });
  series.data.setAll(rows);
}

function clearCharts() {
  for (var i = 0; i < roots.length; i++) { roots[i].dispose(); }
  roots = [];
}

function draw() {
  clearCharts();
  Promise.all([
    getData("kpis"), getData("monthly"), getData("quarterly"),
    getData("by-category"), getData("by-country"), getData("top-products"), getData("discount-profit")
  ]).then(function (data) {
    showKpis(data[0]);
    drawMonthly(data[1]);
    drawQuarterly(data[2]);
    drawColumns("category-chart", data[3], "category", [
      { name: "revenue", label: "Revenue", color: palette[0] },
      { name: "profit", label: "Profit", color: palette[1] }
    ]);
    drawColumns("country-chart", data[4], "country", [
      { name: "revenue", label: "Revenue", color: palette[2] }
    ]);
    drawColumns("products-chart", data[5], "product", [
      { name: "revenue", label: "Revenue", color: palette[3] }
    ]);
    drawScatter(data[6]);
    document.getElementById("error-message").hidden = true;
  }).catch(function (error) {
    var message = document.getElementById("error-message");
    message.textContent = "Could not load dashboard data: " + error.message;
    message.hidden = false;
  });
}

function startDashboard() {
  getData("filters").then(function (data) {
    addOptions("year-filter", data.years);
    addOptions("country-filter", data.countries);
    addOptions("category-filter", data.categories);
    document.getElementById("year-filter").addEventListener("change", function () { filters.year = this.value; draw(); });
    document.getElementById("country-filter").addEventListener("change", function () { filters.country = this.value; draw(); });
    document.getElementById("category-filter").addEventListener("change", function () { filters.category = this.value; draw(); });
    document.getElementById("reset-button").addEventListener("click", function () {
      filters = { year: "all", country: "all", category: "all" };
      document.getElementById("year-filter").value = "all";
      document.getElementById("country-filter").value = "all";
      document.getElementById("category-filter").value = "all";
      draw();
    });
    draw();
  }).catch(function (error) {
    var message = document.getElementById("error-message");
    message.textContent = "Could not connect to the Flask server: " + error.message;
    message.hidden = false;
  });
}

document.addEventListener("DOMContentLoaded", startDashboard);
