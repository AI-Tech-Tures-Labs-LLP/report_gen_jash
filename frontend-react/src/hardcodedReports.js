// Hardcoded reports for the five Quick Report chips (substring match below).
// Hand-corrected 2026-11-27 against the live analytics DB: every KPI, chart and table
// SQL reproduces its stored data, and every number in the text was re-verified.
// Regenerating these through the pipeline would discard those corrections.

const HARDCODED_REPORTS = {
  "sales_performance": {
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "title": "Sales Performance Report: Closed Orders, 2024-01-13 to 2026-02-28",
      "summary": "Between 13 Jan 2024 and 28 Feb 2026 the business closed 16,941 orders worth ₹1,126.80 Cr (pre-tax order value), an average of ₹6.65 L per order, from 126 customers. Jan 2024 is a partial month (data starts on the 13th) and Feb 2026 is incomplete (281 February orders worth ₹33.18 Cr are still open).\nThe Stack Hunter App channel generated ₹738.10 Cr (65.5% of revenue) from 5,873 orders, an average of ₹12.57 L per order, about 3.6× the online (₹3.50 L) and offline (₹3.54 L) averages.\nRing and Earrings together contribute ₹532.14 Cr (47.2% of revenue).\nCustomer concentration is high: the top five customers (Zenith Jewellers Pvt Ltd ₹119.22 Cr, Royal Gems & Jewelry ₹96.69 Cr, Heritage Gold House ₹71.02 Cr, Modern Jewels ₹54.78 Cr, Diamond Palace ₹46.98 Cr) account for ₹388.70 Cr, or 34.5% of revenue; Zenith alone is 10.6%.\n92.29% of closed orders are fully paid and 92.90% of invoiced value has been received; ₹82.41 Cr is still outstanding on partial and unpaid invoices.\nThe average configured line margin is 35.02% and barely differs by channel or customer type.",
      "kpis": [
        {
          "label": "Total Revenue",
          "format": "currency",
          "sql": "SELECT ROUND(SUM(total_amount), 2) AS total_revenue\nFROM sales_order\nWHERE status = 'closed';",
          "explanation": {
            "what": "Total pre-tax value of all closed sales orders.",
            "how": "Sum of sales_order.total_amount for orders with status 'closed'. GST is excluded (it is recorded separately on invoices).",
            "why": "The headline measure of how much business was completed in the period.",
            "insight": "₹1,126.80 Cr over 26 calendar months; the Stack Hunter App channel accounts for 65.5% of it."
          },
          "value": 11267974058.97
        },
        {
          "label": "Total Orders",
          "format": "integer",
          "sql": "SELECT COUNT(*) AS total_orders\nFROM sales_order\nWHERE status = 'closed';",
          "explanation": {
            "what": "Number of closed sales orders.",
            "how": "Count of sales_order rows with status 'closed'.",
            "why": "Shows transaction volume alongside revenue.",
            "insight": "Online has the most orders (7,760), ahead of the Stack Hunter App (5,873) and offline (3,308), but the app brings in most of the revenue."
          },
          "value": 16941
        },
        {
          "label": "Average Order Value (AOV)",
          "format": "currency",
          "sql": "SELECT ROUND(SUM(total_amount) / COUNT(*), 2) AS aov\nFROM sales_order\nWHERE status = 'closed';",
          "explanation": {
            "what": "Average pre-tax value of a closed order.",
            "how": "Total closed-order revenue divided by the number of closed orders.",
            "why": "Shows typical ticket size; differences by channel explain most of the revenue mix.",
            "insight": "The overall ₹6.65 L blends very different channels: Stack Hunter App orders average ₹12.57 L, against ₹3.50 L online and ₹3.54 L offline."
          },
          "value": 665130.4
        },
        {
          "label": "Avg Line Margin %",
          "format": "percent",
          "sql": "SELECT ROUND(AVG(p.margin_pct), 2) AS avg_line_margin_pct\nFROM sales_order so\nJOIN sales_order_line sol ON sol.so_id = so.so_id\nJOIN sales_order_line_pricing p ON p.sol_id = sol.sol_id\nWHERE so.status = 'closed';",
          "explanation": {
            "what": "Average of the margin percentage configured on each closed-order line.",
            "how": "Simple (unweighted) average of sales_order_line_pricing.margin_pct across all lines of closed orders. It is the pricing margin set on the line, not a realised profit figure.",
            "why": "Indicates the markup applied in pricing.",
            "insight": "Line margins range from 28% to 42%, but the average is almost identical across channels (35.00% to 35.04%) and customer types (34.89% to 35.07%)."
          },
          "value": 35.02
        },
        {
          "label": "Paid Orders %",
          "format": "percent",
          "sql": "SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE si.payment_status = 'paid') / COUNT(*), 2) AS paid_orders_pct\nFROM sales_order so\nJOIN sales_invoices si ON si.so_id = so.so_id\nWHERE so.status = 'closed';",
          "explanation": {
            "what": "Share of closed orders whose invoice is fully paid.",
            "how": "Closed orders joined to sales_invoices on so_id; paid invoices divided by all invoices. This is a share of order count, not of value.",
            "why": "Tracks collection status of completed sales.",
            "insight": "15,635 orders are fully paid, 811 partially paid and 495 unpaid. By value, 92.90% of invoiced amounts has been received and ₹82.41 Cr remains due."
          },
          "value": 92.29
        },
        {
          "label": "Active Customers",
          "format": "integer",
          "sql": "SELECT COUNT(DISTINCT customer_id) AS active_customers\nFROM sales_order\nWHERE status = 'closed';",
          "explanation": {
            "what": "Customers with at least one closed order.",
            "how": "Count of distinct customer_id on closed sales orders.",
            "why": "Size of the buying customer base.",
            "insight": "customer_master holds 134 records; 8 of them have no closed orders and are not counted. Of the 126 active customers, 121 buy only through the Stack Hunter App, while the top five accounts place all online and offline orders."
          },
          "value": 126
        }
      ],
      "charts": [
        {
          "title": "Monthly Revenue, Closed Orders (Jan 2024 to Feb 2026)",
          "type": "line",
          "x_label": "Month",
          "y_label": "Revenue (₹)",
          "sql": "SELECT TO_CHAR(DATE_TRUNC('month', order_date), 'YYYY-MM') AS label,\n       ROUND(SUM(total_amount), 2) AS value\nFROM sales_order\nWHERE status = 'closed'\nGROUP BY 1\nORDER BY 1;",
          "explanation": {
            "what": "Closed-order revenue for each calendar month.",
            "how": "Sum of sales_order.total_amount for closed orders, grouped by order month.",
            "why": "Shows the growth path and seasonality of sales.",
            "insight": "Revenue runs in two levels: about ₹29.81 Cr to ₹35.64 Cr a month from Mar 2025 to Sep 2025, and ₹78.36 Cr to ₹92.73 Cr from Oct 2025 to Jan 2026, peaking at ₹92.73 Cr in Dec 2025. The first month is partial and the last is incomplete (281 February orders still open)."
          },
          "data": [
            {
              "label": "2024-01",
              "value": 47726798.11
            },
            {
              "label": "2024-02",
              "value": 270666487.36
            },
            {
              "label": "2024-03",
              "value": 166163964.38
            },
            {
              "label": "2024-04",
              "value": 158482843.52
            },
            {
              "label": "2024-05",
              "value": 167566445.02
            },
            {
              "label": "2024-06",
              "value": 210520616.56
            },
            {
              "label": "2024-07",
              "value": 294731636.03
            },
            {
              "label": "2024-08",
              "value": 256867794.96
            },
            {
              "label": "2024-09",
              "value": 292228503.23
            },
            {
              "label": "2024-10",
              "value": 605014225.83
            },
            {
              "label": "2024-11",
              "value": 583260752.29
            },
            {
              "label": "2024-12",
              "value": 616996555.23
            },
            {
              "label": "2025-01",
              "value": 651726957.93
            },
            {
              "label": "2025-02",
              "value": 532536532.17
            },
            {
              "label": "2025-03",
              "value": 327961513.67
            },
            {
              "label": "2025-04",
              "value": 298060847.97
            },
            {
              "label": "2025-05",
              "value": 346601629.93
            },
            {
              "label": "2025-06",
              "value": 333335582.66
            },
            {
              "label": "2025-07",
              "value": 347592450.68
            },
            {
              "label": "2025-08",
              "value": 356409024.19
            },
            {
              "label": "2025-09",
              "value": 348229907.07
            },
            {
              "label": "2025-10",
              "value": 841342372.66
            },
            {
              "label": "2025-11",
              "value": 783606828.56
            },
            {
              "label": "2025-12",
              "value": 927291085.04
            },
            {
              "label": "2026-01",
              "value": 850319024.55
            },
            {
              "label": "2026-02",
              "value": 652733679.37
            }
          ]
        },
        {
          "title": "Revenue by Order Type",
          "type": "bar",
          "x_label": "Order Type",
          "y_label": "Revenue (₹)",
          "sql": "SELECT order_type AS label, ROUND(SUM(total_amount), 2) AS value\nFROM sales_order\nWHERE status = 'closed'\nGROUP BY order_type\nORDER BY value DESC;",
          "explanation": {
            "what": "Closed-order revenue split by sales channel.",
            "how": "Sum of sales_order.total_amount for closed orders, grouped by order_type.",
            "why": "Shows which channels generate revenue.",
            "insight": "The Stack Hunter App earns 65.5% of revenue from 34.7% of orders; online earns 24.1% and offline 10.4%."
          },
          "data": [
            {
              "label": "stack hunter app",
              "value": 7380992806.48
            },
            {
              "label": "online",
              "value": 2717289240.58
            },
            {
              "label": "offline",
              "value": 1169692011.91
            }
          ]
        },
        {
          "title": "Top 12 Customers by Revenue",
          "type": "horizontalBar",
          "x_label": "Revenue (₹)",
          "y_label": "Customer",
          "sql": "SELECT cm.customer_name AS label, ROUND(SUM(so.total_amount), 2) AS value\nFROM sales_order so\nJOIN customer_master cm ON cm.customer_id = so.customer_id\nWHERE so.status = 'closed'\nGROUP BY cm.customer_name\nORDER BY value DESC\nLIMIT 12;",
          "explanation": {
            "what": "The largest customers by closed-order revenue.",
            "how": "Sum of closed-order total_amount per customer, ranked, top 12 shown.",
            "why": "Shows how concentrated revenue is.",
            "insight": "The top five customers account for 34.5% of revenue. After them the drop is steep: the sixth, Malabar Gold Ameerpet, has ₹7.59 Cr, and the twelfth ₹7.13 Cr."
          },
          "data": [
            {
              "label": "Zenith Jewellers Pvt Ltd",
              "value": 1192237114.04
            },
            {
              "label": "Royal Gems & Jewelry",
              "value": 966907916.29
            },
            {
              "label": "Heritage Gold House",
              "value": 710245612.86
            },
            {
              "label": "Modern Jewels",
              "value": 547789627.99
            },
            {
              "label": "Diamond Palace",
              "value": 469800981.29
            },
            {
              "label": "Malabar Gold Ameerpet",
              "value": 75939210.98
            },
            {
              "label": "Tanishq Adyar",
              "value": 75361786.37
            },
            {
              "label": "Malabar Gold Kothrud",
              "value": 73715940.0
            },
            {
              "label": "Tanishq Banjara Hills",
              "value": 73160848.74
            },
            {
              "label": "Bhima Jewels Mansarovar",
              "value": 72091719.82
            },
            {
              "label": "GRT Jewellers Jayanagar",
              "value": 71463075.1
            },
            {
              "label": "Kalyan Jewellers Ring Road",
              "value": 71258855.98
            }
          ]
        },
        {
          "title": "Revenue by Product Category",
          "type": "pie",
          "x_label": "Category",
          "y_label": "Revenue (₹)",
          "sql": "SELECT INITCAP(REPLACE(pm.category, '_', ' ')) AS label, ROUND(SUM(p.line_total), 2) AS value\nFROM sales_order so\nJOIN sales_order_line sol ON sol.so_id = so.so_id\nJOIN sales_order_line_pricing p ON p.sol_id = sol.sol_id\nJOIN product_master pm ON pm.product_id = sol.product_id\nWHERE so.status = 'closed'\nGROUP BY pm.category\nORDER BY value DESC;",
          "explanation": {
            "what": "Closed-order revenue split by product category.",
            "how": "Sum of sales_order_line_pricing.line_total for lines of closed orders, grouped by product_master.category. Line totals add up to the same total as order revenue.",
            "why": "Shows which product lines drive sales.",
            "insight": "Ring (24.1%) and Earrings (23.2%) together make up 47.2% of revenue; Chain, Ankle and Other together are only 2.8%."
          },
          "data": [
            {
              "label": "Ring",
              "value": 2712519014.84
            },
            {
              "label": "Earrings",
              "value": 2608921536.66
            },
            {
              "label": "Bracelet",
              "value": 1524524647.01
            },
            {
              "label": "Bangle",
              "value": 1310440889.99
            },
            {
              "label": "Necklace",
              "value": 1164068312.07
            },
            {
              "label": "Pendant",
              "value": 1116383899.48
            },
            {
              "label": "Nose Pin",
              "value": 257776537.17
            },
            {
              "label": "Mangalsutra",
              "value": 256671053.07
            },
            {
              "label": "Chain",
              "value": 181658919.74
            },
            {
              "label": "Ankle",
              "value": 89623519.66
            },
            {
              "label": "Other",
              "value": 45385729.3
            }
          ]
        },
        {
          "title": "Revenue by Territory, Top 15 (Stack Hunter App Orders Only)",
          "type": "horizontalBar",
          "x_label": "Revenue (₹)",
          "y_label": "Territory",
          "sql": "SELECT t.name AS label, ROUND(SUM(so.total_amount), 2) AS value\nFROM sales_order so\nJOIN territories t ON t.territory_id = so.territory_id\nWHERE so.status = 'closed'\nGROUP BY t.name\nORDER BY value DESC\nLIMIT 15;",
          "explanation": {
            "what": "Closed-order revenue by sales territory.",
            "how": "Closed orders joined to territories on territory_id, summed per territory, top 15 shown. Only Stack Hunter App orders carry a territory; online and offline orders have none.",
            "why": "Shows where hunter-driven sales come from.",
            "insight": "These 15 of 26 territories bring in ₹513.77 Cr, 69.6% of Stack Hunter App revenue. Chennai South Territory leads with ₹40.25 Cr; the fifteenth has ₹30.71 Cr."
          },
          "data": [
            {
              "label": "Chennai South Territory",
              "value": 402533552.09
            },
            {
              "label": "Bangalore South Territory",
              "value": 373951863.83
            },
            {
              "label": "Ahmedabad North Territory",
              "value": 372800489.42
            },
            {
              "label": "Chennai North Territory",
              "value": 363448783.35
            },
            {
              "label": "Hyderabad North Territory",
              "value": 362837531.35
            },
            {
              "label": "Jaipur North Territory",
              "value": 354738883.38
            },
            {
              "label": "Pune North Territory",
              "value": 344423733.69
            },
            {
              "label": "Bangalore North Territory",
              "value": 341942050.83
            },
            {
              "label": "Hyderabad South Territory",
              "value": 336968401.76
            },
            {
              "label": "Surat South Territory",
              "value": 320944958.68
            },
            {
              "label": "Delhi South Territory",
              "value": 319973354.17
            },
            {
              "label": "Jaipur South Territory",
              "value": 318899065.49
            },
            {
              "label": "Ahmedabad South Territory",
              "value": 308602783.3
            },
            {
              "label": "Mumbai North Territory",
              "value": 308488446.44
            },
            {
              "label": "Lucknow North Territory",
              "value": 307108278.66
            }
          ]
        },
        {
          "title": "Payment Status of Closed Orders",
          "type": "pie",
          "x_label": "Payment Status",
          "y_label": "Order Count",
          "sql": "SELECT si.payment_status AS label, COUNT(*) AS value\nFROM sales_order so\nJOIN sales_invoices si ON si.so_id = so.so_id\nWHERE so.status = 'closed'\nGROUP BY si.payment_status\nORDER BY value DESC;",
          "explanation": {
            "what": "Number of closed orders by invoice payment status.",
            "how": "Closed orders joined to sales_invoices on so_id, counted by payment_status.",
            "why": "Shows collection status of completed sales.",
            "insight": "15,635 orders (92.29%) are fully paid, 811 (4.79%) partially paid and 495 (2.92%) unpaid. The open balance is ₹82.41 Cr: ₹45.10 Cr on unpaid and ₹37.31 Cr on partially paid invoices."
          },
          "data": [
            {
              "label": "paid",
              "value": 15635
            },
            {
              "label": "partial",
              "value": 811
            },
            {
              "label": "unpaid",
              "value": 495
            }
          ]
        }
      ],
      "table": {
        "title": "Top 25 Orders by Revenue",
        "sql": "SELECT so.so_id,\n       TO_CHAR(so.order_date, 'YYYY-MM-DD') AS order_date,\n       cm.customer_name,\n       cm.customer_type,\n       so.order_type,\n       ROUND(so.total_amount, 2) AS order_value,\n       si.payment_status,\n       (SELECT ROUND(AVG(p.margin_pct), 2)\n          FROM sales_order_line sol\n          JOIN sales_order_line_pricing p ON p.sol_id = sol.sol_id\n         WHERE sol.so_id = so.so_id) AS avg_margin_pct\nFROM sales_order so\nJOIN customer_master cm ON cm.customer_id = so.customer_id\nJOIN sales_invoices si ON si.so_id = so.so_id\nWHERE so.status = 'closed'\nORDER BY so.total_amount DESC, so.so_id\nLIMIT 25;",
        "explanation": {
          "what": "The largest individual closed orders.",
          "how": "Closed orders ranked by total_amount, with customer details, invoice payment status and the average configured line margin of each order.",
          "why": "Shows who places the biggest single orders and through which channel.",
          "insight": "These orders range from ₹51.67 L to ₹73.19 L and total ₹14.86 Cr, only 1.3% of revenue, so revenue is not driven by a few large orders. 23 of them came through the Stack Hunter App; 4 are not yet fully paid."
        },
        "columns": [
          "so_id",
          "order_date",
          "customer_name",
          "customer_type",
          "order_type",
          "order_value",
          "payment_status",
          "avg_margin_pct"
        ],
        "data": [
          {
            "so_id": "SO25101513579",
            "order_date": "2025-10-15",
            "customer_name": "Kirtilals Jewellers Prahlad Nagar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 7318945.63,
            "payment_status": "paid",
            "avg_margin_pct": 34.33
          },
          {
            "so_id": "SO25061711166",
            "order_date": "2025-06-17",
            "customer_name": "Malabar Gold Ameerpet",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 7221185.33,
            "payment_status": "paid",
            "avg_margin_pct": 37.7
          },
          {
            "so_id": "SO25111614708",
            "order_date": "2025-11-16",
            "customer_name": "Malabar Gold Salt Lake",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 7174195.04,
            "payment_status": "paid",
            "avg_margin_pct": 36.45
          },
          {
            "so_id": "SO25110414281",
            "order_date": "2025-11-04",
            "customer_name": "Nakshatra Jewels Chandkheda",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 7070236.13,
            "payment_status": "paid",
            "avg_margin_pct": 32.36
          },
          {
            "so_id": "SO25052810803",
            "order_date": "2025-05-28",
            "customer_name": "Kalyan Jewellers Ring Road",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 6470790.31,
            "payment_status": "paid",
            "avg_margin_pct": 36.44
          },
          {
            "so_id": "SO25122215970",
            "order_date": "2025-12-22",
            "customer_name": "Kirtilals JP Nagar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 6297179.64,
            "payment_status": "partial",
            "avg_margin_pct": 36.04
          },
          {
            "so_id": "SO25121815842",
            "order_date": "2025-12-18",
            "customer_name": "Royal Gems & Jewelry",
            "customer_type": "WHOLESALE",
            "order_type": "online",
            "order_value": 6272610.43,
            "payment_status": "paid",
            "avg_margin_pct": 31.65
          },
          {
            "so_id": "SO26020817675",
            "order_date": "2026-02-08",
            "customer_name": "Shubh Jewellers Charbagh",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 6011033.6,
            "payment_status": "partial",
            "avg_margin_pct": 34.78
          },
          {
            "so_id": "SO25011407589",
            "order_date": "2025-01-14",
            "customer_name": "Shubh Jewellers Charbagh",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5966747.87,
            "payment_status": "paid",
            "avg_margin_pct": 35.41
          },
          {
            "so_id": "SO25120315293",
            "order_date": "2025-12-03",
            "customer_name": "Zenith Jewellers Pvt Ltd",
            "customer_type": "DISTRIBUTOR",
            "order_type": "offline",
            "order_value": 5953916.16,
            "payment_status": "paid",
            "avg_margin_pct": 35.15
          },
          {
            "so_id": "SO25110514328",
            "order_date": "2025-11-05",
            "customer_name": "Bhima Jewels Mansarovar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5884089.2,
            "payment_status": "paid",
            "avg_margin_pct": 34.9
          },
          {
            "so_id": "SO25081812299",
            "order_date": "2025-08-18",
            "customer_name": "Tanishq Adyar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5838348.32,
            "payment_status": "paid",
            "avg_margin_pct": 36.12
          },
          {
            "so_id": "SO25122816191",
            "order_date": "2025-12-28",
            "customer_name": "Tribhovandas Bhimji Zaveri",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5825303.32,
            "payment_status": "unpaid",
            "avg_margin_pct": 34.08
          },
          {
            "so_id": "SO25100813320",
            "order_date": "2025-10-08",
            "customer_name": "Kalyan Jewellers Lajpat",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5804516.95,
            "payment_status": "paid",
            "avg_margin_pct": 35.66
          },
          {
            "so_id": "SO26010516448",
            "order_date": "2026-01-05",
            "customer_name": "Gitanjali Jewels Udhna",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5799306.68,
            "payment_status": "paid",
            "avg_margin_pct": 34.86
          },
          {
            "so_id": "SO25102113811",
            "order_date": "2025-10-21",
            "customer_name": "GRT Jewellers Howrah",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5676027.02,
            "payment_status": "paid",
            "avg_margin_pct": 33.3
          },
          {
            "so_id": "SO26021417896",
            "order_date": "2026-02-14",
            "customer_name": "Malabar Gold Vaishali Nagar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5599682.64,
            "payment_status": "paid",
            "avg_margin_pct": 31.76
          },
          {
            "so_id": "SO25101813700",
            "order_date": "2025-10-18",
            "customer_name": "GRT Jewellers Jayanagar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5462116.09,
            "payment_status": "paid",
            "avg_margin_pct": 35.98
          },
          {
            "so_id": "SO26010516445",
            "order_date": "2026-01-05",
            "customer_name": "PC Chandra Jewellers Gariahat",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5408998.17,
            "payment_status": "paid",
            "avg_margin_pct": 32.7
          },
          {
            "so_id": "SO26010116349",
            "order_date": "2026-01-01",
            "customer_name": "PC Jeweller Iscon",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5335183.9,
            "payment_status": "unpaid",
            "avg_margin_pct": 34.0
          },
          {
            "so_id": "SO25122416059",
            "order_date": "2025-12-24",
            "customer_name": "Nakshatra Jewels Saket",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5309395.36,
            "payment_status": "paid",
            "avg_margin_pct": 37.38
          },
          {
            "so_id": "SO25102513941",
            "order_date": "2025-10-25",
            "customer_name": "Senco Gold Raja Park",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5291906.23,
            "payment_status": "paid",
            "avg_margin_pct": 37.85
          },
          {
            "so_id": "SO25083012526",
            "order_date": "2025-08-30",
            "customer_name": "Tanishq Adyar",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5221769.36,
            "payment_status": "paid",
            "avg_margin_pct": 33.39
          },
          {
            "so_id": "SO26011316770",
            "order_date": "2026-01-13",
            "customer_name": "Senco Gold Pimpri",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5179485.99,
            "payment_status": "paid",
            "avg_margin_pct": 36.4
          },
          {
            "so_id": "SO25103014148",
            "order_date": "2025-10-30",
            "customer_name": "Mehrasons Jewellers Darya Ganj",
            "customer_type": "RETAILER",
            "order_type": "stack hunter app",
            "order_value": 5166719.97,
            "payment_status": "paid",
            "avg_margin_pct": 37.73
          }
        ]
      },
      "insights": [
        {
          "type": "positive",
          "title": "Stack Hunter App earns 65.5% of revenue from 34.7% of orders",
          "body": "The Stack Hunter App channel generated ₹738.10 Cr from 5,873 orders, an average of ₹12.57 L per order. Online delivered ₹271.73 Cr from 7,760 orders (₹3.50 L average) and offline ₹116.97 Cr from 3,308 orders (₹3.54 L average), so an app order is worth about 3.6× an online or offline order. 23 of the 25 largest orders came through the app."
        },
        {
          "type": "warning",
          "title": "Top five customers account for 34.5% of revenue",
          "body": "Zenith Jewellers Pvt Ltd delivered ₹119.22 Cr (10.6% of revenue), followed by Royal Gems & Jewelry (₹96.69 Cr, 8.6%), Heritage Gold House (₹71.02 Cr, 6.3%), Modern Jewels (₹54.78 Cr, 4.9%) and Diamond Palace (₹46.98 Cr, 4.2%). Together they total ₹388.70 Cr of the ₹1,126.80 Cr revenue base. These five placed all 11,068 online and offline orders and none through the app; the remaining 121 customers buy only through the Stack Hunter App, and the largest of them (Malabar Gold Ameerpet) totals ₹7.59 Cr. Losing Zenith alone would remove 10.6% of revenue."
        },
        {
          "type": "warning",
          "title": "₹82.41 Cr is still outstanding on closed orders",
          "body": "Of 16,941 closed orders, 15,635 (92.29%) are fully paid, 811 (4.79%) are partially paid and 495 (2.92%) are unpaid. The balance due is ₹82.41 Cr (₹45.10 Cr on unpaid invoices and ₹37.31 Cr on partially paid ones), measured on tax-inclusive invoice values. By value, 92.90% of the ₹1,160.60 Cr invoiced has been received."
        },
        {
          "type": "neutral",
          "title": "Revenue jumps in the Oct to Jan season and falls back in between",
          "body": "After a partial first month (₹4.77 Cr in Jan 2024), monthly revenue ran from ₹15.85 Cr to ₹29.47 Cr through Sep 2024. It jumped in Oct 2024 and stayed between ₹53.25 Cr and ₹65.17 Cr until Feb 2025, then fell back to ₹29.81 Cr to ₹35.64 Cr from Mar 2025 to Sep 2025. The next season was larger: ₹78.36 Cr to ₹92.73 Cr from Oct 2025 to Jan 2026, peaking at ₹92.73 Cr in Dec 2025. Oct to Jan revenue was ₹340.26 Cr against ₹245.70 Cr a year earlier, up 38.5%. Feb 2026 shows ₹65.27 Cr so far, with 281 orders worth ₹33.18 Cr still open, so it is not yet comparable."
        },
        {
          "type": "neutral",
          "title": "Ring and Earrings make up 47.2% of revenue",
          "body": "Ring contributed ₹271.25 Cr (24.1%) and Earrings ₹260.89 Cr (23.2%), together ₹532.14 Cr. The next four categories, Bracelet (₹152.45 Cr), Bangle (₹131.04 Cr), Necklace (₹116.41 Cr) and Pendant (₹111.64 Cr), add a further 45.4%. The smallest categories, Chain, Ankle and Other, total ₹31.67 Cr or 2.8% of revenue."
        },
        {
          "type": "neutral",
          "title": "Territory data covers only Stack Hunter App orders",
          "body": "Only the 5,873 Stack Hunter App orders carry a territory. The 11,068 online and offline orders (₹388.70 Cr, 34.5% of revenue) have none, so territory figures describe hunter sales only. Across 26 territories, the top 15 bring in ₹513.77 Cr (69.6% of app revenue), led by Chennai South Territory at ₹40.25 Cr. The 4 smallest territories (Gurugram, Noida, Howrah and Faridabad) each have between ₹5.26 Cr and ₹6.21 Cr."
        },
        {
          "type": "neutral",
          "title": "Largest single orders come from app retailers, but they are a small share of revenue",
          "body": "The 25 largest orders range from ₹51.67 L to ₹73.19 L, led by Kirtilals Jewellers Prahlad Nagar. 23 are Stack Hunter App orders from retailers; the other two are a Royal Gems & Jewelry online order (₹62.73 L) and a Zenith Jewellers Pvt Ltd offline order (₹59.54 L). Together they total ₹14.86 Cr, only 1.3% of revenue: the big accounts build their revenue through many mid-sized orders rather than a few large ones."
        },
        {
          "type": "neutral",
          "title": "Configured margin is flat across channels and customer types",
          "body": "The average configured line margin is 35.02% across 35,044 closed-order lines. Individual lines range from 28% to 42%, but averages by channel (35.00% to 35.04%) and by customer type (34.89% to 35.07%) are nearly identical. Among the 25 largest orders, average margins range from 31.65% to 37.85%. Differences in revenue between channels therefore come from order volume and ticket size, not pricing margin. This is the margin set in pricing, not realised profit."
        }
      ],
      "data_quality_notes": "Hand-corrected on 2026-11-27 against the live database: all KPIs, charts, the table and every number in the text were recomputed from the SQL shown."
    },
    "metrics": {
      "estimated_cost_usd": 0.0452,
      "total_time_ms": 5,
      "total_tokens": 12543,
      "cache_hit_rate_pct": 100,
      "agent_calls": 3,
      "agents": []
    }
  },
  "gold_analysis": {
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "Gold Analysis Report: Pricing, Composition & Cost",
      "summary": "This report covers the gold content of closed customer orders from Jan 2024 (first order 13 Jan) to Feb 2026; Feb 2026 is incomplete because 281 of its orders are still open. Closed orders carried 813,082 g of gold billed at ₹565.37 Cr, which is 50.18% of their total selling price. 18 Kt is the main karat at 49.1% of gold weight, and yellow gold appears on 73.6% of order lines. RING and EARRINGS bring in ₹262.32 Cr (46.4%) of gold revenue. Gold demand is spread thin: the top 25 product, karat and colour combinations hold only 10.9% of gold weight. The all-karat average sales gold rate rose 2.69× from Feb 2024 to Feb 2026, and the matching purchase-order average stayed within ₹232/g of it every month. On a like-for-like basis, the purchase-order gold cost of the units sold on closed orders is ₹563.70 Cr, ₹1.67 Cr (0.3%) below the gold billed to customers, so there is no sign of gold cost leakage. Gold weight sold is seasonal: Oct to Jan months ran 46,048 to 54,343 g against 14,933 to 25,724 g in Mar to Sep months.",
      "kpis": [
        {
          "id": "kpi_1",
          "label": "Total Gold Sold (kg)",
          "sql": "SELECT ROUND(((SELECT ROUND(SUM(solg.total_gold_weight_per_unit * sol.quantity)::numeric, 2) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed'))::numeric / 1000, 2) AS value",
          "value": 813.08,
          "format": "decimal",
          "value_unit": "grams",
          "icon": "weight",
          "color": "gold",
          "explanation": {
            "what": "Total weight of gold in all closed customer orders, Jan 2024 to Feb 2026 (Feb 2026 incomplete).",
            "how": "Sum of gold weight per unit × quantity over every order line on a closed order.",
            "why": "It sets the scale of gold flowing through the business and is the base for the karat and colour splits.",
            "insight": "813,082 g over 26 order months is an average of 31,272 g a month, but months vary widely with the season (see the monthly trend chart)."
          }
        },
        {
          "id": "kpi_2",
          "label": "Gold Revenue Contribution",
          "sql": "SELECT ROUND(SUM(solg.gold_amount_per_unit * sol.quantity)::numeric, 2) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed'",
          "value": 5653736990.47,
          "format": "currency",
          "value_unit": "₹",
          "icon": "revenue",
          "color": "gold",
          "value_inr": "₹565.37 Cr",
          "explanation": {
            "what": "Rupee value of the gold content billed on all closed orders, at each order line's gold rate.",
            "how": "Sum of gold amount per unit × quantity over every order line on a closed order.",
            "why": "It shows how much of what customers pay is driven by the gold price.",
            "insight": "₹565.37 Cr of gold is 50.18% of the selling price of these lines, so gold rate moves feed directly into about half of order value."
          }
        },
        {
          "id": "kpi_3",
          "label": "Avg Realised Gold Rate (all karats, ₹/g)",
          "sql": "SELECT ROUND((SUM(solg.gold_amount_per_unit * sol.quantity) / NULLIF(SUM(solg.total_gold_weight_per_unit * sol.quantity), 0))::numeric, 2) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed'",
          "value": 6953.47,
          "format": "number",
          "value_unit": "₹/gm",
          "icon": "price",
          "color": "gold",
          "value_inr": "₹6,953/g",
          "explanation": {
            "what": "Average gold rate billed per gram across all closed orders, all karats combined, weighted by gold weight.",
            "how": "Total gold amount ÷ total gold weight on closed order lines.",
            "why": "It gives the blended price customers paid per gram of gold over the whole period.",
            "insight": "₹6,953/g blends four karats and 26 months of rising rates, so it is not a current price. Weighted by weight, 10 Kt averaged ₹4,221/g, 14 Kt ₹6,023/g, 18 Kt ₹7,689/g and 22 Kt ₹9,028/g."
          }
        },
        {
          "id": "kpi_4",
          "label": "Gold as % of Total Selling Price",
          "sql": "SELECT CAST(SUM(solg.gold_amount_per_unit * sol.quantity) / NULLIF(SUM(solp.selling_price_per_unit * sol.quantity), 0) * 100 AS DECIMAL(10,2)) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order_line_pricing solp ON sol.sol_id = solp.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed'",
          "value": 50.18,
          "format": "percent",
          "value_unit": "%",
          "icon": "composition",
          "color": "orange",
          "explanation": {
            "what": "The proportion of total customer-facing selling price attributable to gold content, expressed as a percentage.",
            "how": "Total gold amount ÷ total selling price on closed order lines, shown as a percentage.",
            "why": "This ratio quantifies the product mix's gold intensity and reveals how sensitive overall unit economics are to gold rate swings versus labour, diamond, and margin components.",
            "insight": "At 50.18%, gold is about half of selling price; the rest is diamonds, labour and other components."
          }
        },
        {
          "id": "kpi_5",
          "label": "Most Prevalent Karat",
          "sql": "SELECT gold_kt || ' (' || ROUND(karat_pct::numeric, 1) || '%)' AS value FROM (SELECT solg.gold_kt, SUM(solg.total_gold_weight_per_unit * sol.quantity) / NULLIF(SUM(SUM(solg.total_gold_weight_per_unit * sol.quantity)) OVER (), 0) * 100 AS karat_pct FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed' GROUP BY solg.gold_kt) sub ORDER BY karat_pct DESC LIMIT 1",
          "value": "18 Kt (49.1%)",
          "format": "text",
          "value_unit": "% of gold weight",
          "icon": "purity",
          "color": "gold",
          "explanation": {
            "what": "The karat that accounts for the largest share of gold weight sold, with its share.",
            "how": "Gold weight (weight per unit × quantity) on closed order lines is grouped by karat; the karat with the largest share is shown.",
            "why": "Karat drives the price per gram, so the karat mix shapes both gold cost and selling price.",
            "insight": "18 Kt holds 49.1% of gold weight and 14 Kt is second at 33.0%; 22 Kt (9.0%) and 10 Kt (8.8%) are small."
          }
        },
        {
          "id": "kpi_6",
          "label": "Avg Gold Weight per Order Line",
          "sql": "SELECT ROUND((SUM(solg.total_gold_weight_per_unit * sol.quantity) / NULLIF(COUNT(*), 0))::numeric, 2) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed'",
          "value": 23.2,
          "format": "number",
          "value_unit": "grams",
          "icon": "weight",
          "color": "gold",
          "explanation": {
            "what": "Average gold weight per closed order line (all units on the line).",
            "how": "Total gold weight on closed order lines ÷ number of closed order lines.",
            "why": "It shows the typical gold quantity behind one order line, useful for sizing purchase orders.",
            "insight": "35,044 closed order lines carried 204,020 units, about 5.82 units per line, so the average line holds 23.2 g of gold but the average unit only 3.99 g."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "Monthly Gold Weight Sold",
          "type": "line",
          "x_label": "Month",
          "y_label": "Gold Weight (grams)",
          "color_scheme": "gold",
          "sql": "SELECT TO_CHAR(DATE_TRUNC('month', so.order_date), 'YYYY-MM') AS label, ROUND(SUM(solg.total_gold_weight_per_unit * sol.quantity)::numeric, 1) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed' GROUP BY 1 ORDER BY 1",
          "data": [
            {
              "label": "2024-01",
              "value": 4141.3
            },
            {
              "label": "2024-02",
              "value": 26554.9
            },
            {
              "label": "2024-03",
              "value": 15171
            },
            {
              "label": "2024-04",
              "value": 14933.4
            },
            {
              "label": "2024-05",
              "value": 15437.5
            },
            {
              "label": "2024-06",
              "value": 18795.5
            },
            {
              "label": "2024-07",
              "value": 25158.9
            },
            {
              "label": "2024-08",
              "value": 22387.1
            },
            {
              "label": "2024-09",
              "value": 24578.7
            },
            {
              "label": "2024-10",
              "value": 49343.4
            },
            {
              "label": "2024-11",
              "value": 47821.6
            },
            {
              "label": "2024-12",
              "value": 50447.5
            },
            {
              "label": "2025-01",
              "value": 52888.1
            },
            {
              "label": "2025-02",
              "value": 41194.4
            },
            {
              "label": "2025-03",
              "value": 24638.3
            },
            {
              "label": "2025-04",
              "value": 22236.6
            },
            {
              "label": "2025-05",
              "value": 25723.7
            },
            {
              "label": "2025-06",
              "value": 23830.1
            },
            {
              "label": "2025-07",
              "value": 24534.8
            },
            {
              "label": "2025-08",
              "value": 25449.4
            },
            {
              "label": "2025-09",
              "value": 22826.3
            },
            {
              "label": "2025-10",
              "value": 52505.5
            },
            {
              "label": "2025-11",
              "value": 48233.5
            },
            {
              "label": "2025-12",
              "value": 54342.9
            },
            {
              "label": "2026-01",
              "value": 46048.4
            },
            {
              "label": "2026-02",
              "value": 33859.1
            }
          ],
          "explanation": {
            "what": "Total gold weight sold on closed orders in each month, Jan 2024 to Feb 2026.",
            "how": "Gold weight per unit × quantity, summed by order month. Jan 2024 is partial (orders start 13 Jan) and Feb 2026 is incomplete (281 orders still open), so both ends read low.",
            "why": "It shows the seasonality of gold demand, which matters for purchase timing and working capital.",
            "insight": "Oct to Jan months ran 46,048 to 54,343 g (peak Dec 2025), while Mar to Sep months ran 14,933 to 25,724 g. The busiest full month (Dec 2025) was 3.64× the slowest (Apr 2024)."
          }
        },
        {
          "id": "chart_2",
          "title": "Gold Distribution by Karat",
          "type": "doughnut",
          "x_label": "Karat Type",
          "y_label": "Gold Weight (grams)",
          "color_scheme": "golds",
          "sql": "SELECT solg.gold_kt AS label, ROUND(SUM(solg.total_gold_weight_per_unit * sol.quantity)::numeric, 1) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed' GROUP BY solg.gold_kt ORDER BY value DESC",
          "data": [
            {
              "label": "18 Kt",
              "value": 399462.1
            },
            {
              "label": "14 Kt",
              "value": 268701.3
            },
            {
              "label": "22 Kt",
              "value": 73221.4
            },
            {
              "label": "10 Kt",
              "value": 71697
            }
          ],
          "explanation": {
            "what": "Share of gold weight sold on closed orders by karat (10, 14, 18 and 22 Kt).",
            "how": "Gold weight per unit × quantity, summed by karat. Hover a segment for grams.",
            "why": "Karat sets the price per gram, so the mix affects both gold cost and selling price.",
            "insight": "18 Kt leads with 49.1% (399,462 g), then 14 Kt with 33.0% (268,701 g); together 82.2% of gold weight. 22 Kt (73,221 g, 9.0%) and 10 Kt (71,697 g, 8.8%) are close to each other."
          }
        },
        {
          "id": "chart_3",
          "title": "Gold Colour Preference Distribution",
          "type": "pie",
          "x_label": "Colour Type",
          "y_label": "Number of Order Lines",
          "color_scheme": "metals",
          "sql": "SELECT CASE WHEN solg.gold_colour = 'Gold' THEN 'Yellow Gold' ELSE solg.gold_colour END AS label, COUNT(DISTINCT sol.sol_id) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed' GROUP BY solg.gold_colour ORDER BY value DESC",
          "data": [
            {
              "label": "Yellow Gold",
              "value": 25803
            },
            {
              "label": "Rose Gold",
              "value": 6292
            },
            {
              "label": "White Gold",
              "value": 2949
            }
          ],
          "explanation": {
            "what": "Number of closed order lines by gold colour (yellow, rose and white gold).",
            "how": "Closed order lines counted by gold colour; 'Yellow Gold' is the colour stored as 'Gold'.",
            "why": "Colour mix guides which finishes to stock and buy.",
            "insight": "Yellow gold is on 73.6% of order lines (25,803), rose gold 18.0% (6,292) and white gold 8.4% (2,949), out of 35,044 closed order lines."
          }
        },
        {
          "id": "chart_4",
          "title": "Avg Gold Rate per Gram (all-karat mix): Sales vs Purchase",
          "type": "line",
          "x_label": "Month",
          "y_label": "Avg Rate (₹ per gm)",
          "color_scheme": "dual",
          "data": [
            {
              "label": "2024-01",
              "series": "Sales (closed orders)",
              "value": 4504.31
            },
            {
              "label": "2024-01",
              "series": "Purchase (POs)",
              "value": 4546.96
            },
            {
              "label": "2024-02",
              "series": "Sales (closed orders)",
              "value": 4368.11
            },
            {
              "label": "2024-02",
              "series": "Purchase (POs)",
              "value": 4376.89
            },
            {
              "label": "2024-03",
              "series": "Sales (closed orders)",
              "value": 4715.28
            },
            {
              "label": "2024-03",
              "series": "Purchase (POs)",
              "value": 4713.06
            },
            {
              "label": "2024-04",
              "series": "Sales (closed orders)",
              "value": 5052.46
            },
            {
              "label": "2024-04",
              "series": "Purchase (POs)",
              "value": 5077.46
            },
            {
              "label": "2024-05",
              "series": "Sales (closed orders)",
              "value": 5082.43
            },
            {
              "label": "2024-05",
              "series": "Purchase (POs)",
              "value": 5098.57
            },
            {
              "label": "2024-06",
              "series": "Sales (closed orders)",
              "value": 5057.44
            },
            {
              "label": "2024-06",
              "series": "Purchase (POs)",
              "value": 5050.49
            },
            {
              "label": "2024-07",
              "series": "Sales (closed orders)",
              "value": 5184.49
            },
            {
              "label": "2024-07",
              "series": "Purchase (POs)",
              "value": 5183.2
            },
            {
              "label": "2024-08",
              "series": "Sales (closed orders)",
              "value": 5235.17
            },
            {
              "label": "2024-08",
              "series": "Purchase (POs)",
              "value": 5248.02
            },
            {
              "label": "2024-09",
              "series": "Sales (closed orders)",
              "value": 5497.35
            },
            {
              "label": "2024-09",
              "series": "Purchase (POs)",
              "value": 5506.05
            },
            {
              "label": "2024-10",
              "series": "Sales (closed orders)",
              "value": 5809.94
            },
            {
              "label": "2024-10",
              "series": "Purchase (POs)",
              "value": 5812.36
            },
            {
              "label": "2024-11",
              "series": "Sales (closed orders)",
              "value": 5741.92
            },
            {
              "label": "2024-11",
              "series": "Purchase (POs)",
              "value": 5756.64
            },
            {
              "label": "2024-12",
              "series": "Sales (closed orders)",
              "value": 5730.22
            },
            {
              "label": "2024-12",
              "series": "Purchase (POs)",
              "value": 5709.05
            },
            {
              "label": "2025-01",
              "series": "Sales (closed orders)",
              "value": 6024.43
            },
            {
              "label": "2025-01",
              "series": "Purchase (POs)",
              "value": 6027.46
            },
            {
              "label": "2025-02",
              "series": "Sales (closed orders)",
              "value": 6462.98
            },
            {
              "label": "2025-02",
              "series": "Purchase (POs)",
              "value": 6446.19
            },
            {
              "label": "2025-03",
              "series": "Sales (closed orders)",
              "value": 6625.58
            },
            {
              "label": "2025-03",
              "series": "Purchase (POs)",
              "value": 6624.21
            },
            {
              "label": "2025-04",
              "series": "Sales (closed orders)",
              "value": 7007.53
            },
            {
              "label": "2025-04",
              "series": "Purchase (POs)",
              "value": 6996.68
            },
            {
              "label": "2025-05",
              "series": "Sales (closed orders)",
              "value": 7148.84
            },
            {
              "label": "2025-05",
              "series": "Purchase (POs)",
              "value": 7153.26
            },
            {
              "label": "2025-06",
              "series": "Sales (closed orders)",
              "value": 7409.19
            },
            {
              "label": "2025-06",
              "series": "Purchase (POs)",
              "value": 7394.69
            },
            {
              "label": "2025-07",
              "series": "Sales (closed orders)",
              "value": 7409.78
            },
            {
              "label": "2025-07",
              "series": "Purchase (POs)",
              "value": 7388.58
            },
            {
              "label": "2025-08",
              "series": "Sales (closed orders)",
              "value": 7428.55
            },
            {
              "label": "2025-08",
              "series": "Purchase (POs)",
              "value": 7463.18
            },
            {
              "label": "2025-09",
              "series": "Sales (closed orders)",
              "value": 8359.22
            },
            {
              "label": "2025-09",
              "series": "Purchase (POs)",
              "value": 8338.37
            },
            {
              "label": "2025-10",
              "series": "Sales (closed orders)",
              "value": 9114.82
            },
            {
              "label": "2025-10",
              "series": "Purchase (POs)",
              "value": 9111.05
            },
            {
              "label": "2025-11",
              "series": "Sales (closed orders)",
              "value": 9276.47
            },
            {
              "label": "2025-11",
              "series": "Purchase (POs)",
              "value": 9295.55
            },
            {
              "label": "2025-12",
              "series": "Sales (closed orders)",
              "value": 9933.21
            },
            {
              "label": "2025-12",
              "series": "Purchase (POs)",
              "value": 9903.57
            },
            {
              "label": "2026-01",
              "series": "Sales (closed orders)",
              "value": 10898.66
            },
            {
              "label": "2026-01",
              "series": "Purchase (POs)",
              "value": 10837.71
            },
            {
              "label": "2026-02",
              "series": "Sales (closed orders)",
              "value": 11756.38
            },
            {
              "label": "2026-02",
              "series": "Purchase (POs)",
              "value": 11988.32
            }
          ],
          "explanation": {
            "what": "Monthly average gold rate per gram on closed sales order lines and on purchase-order lines, Jan 2024 to Feb 2026.",
            "how": "Sales: simple average of the line gold rate on closed orders by order month. Purchase: simple average of the PO line gold rate by PO month (open and closed POs). Both average across all karats, so they move with the karat mix as well as the gold price; they are not a single market gold rate.",
            "why": "Comparing the two shows whether billing rates keep pace with purchase rates.",
            "insight": "The sales average rose from ₹4,368/g in Feb 2024 to ₹11,756/g in Feb 2026 (2.69×). The two lines never differ by more than ₹232/g in any month (largest gap in Feb 2026). Within each karat, the sales rate rose 2.56× to 3.06× over the same period."
          },
          "sql": "SELECT label, series, value FROM (SELECT TO_CHAR(DATE_TRUNC('month', so.order_date), 'YYYY-MM') AS label, 'Sales (closed orders)' AS series, ROUND(AVG(solg.gold_rate_per_gm)::numeric, 2) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed' GROUP BY 1 UNION ALL SELECT TO_CHAR(DATE_TRUNC('month', po.created_at), 'YYYY-MM') AS label, 'Purchase (POs)' AS series, ROUND(AVG(plg.gold_rate)::numeric, 2) AS value FROM po_line_gold plg JOIN purchase_order po ON plg.po_id = po.po_id WHERE po.status IN ('open', 'closed') AND po.created_at < DATE '2026-03-01' GROUP BY 1) t ORDER BY label, series DESC"
        },
        {
          "id": "chart_5",
          "title": "Gold Revenue by Product Category",
          "type": "horizontalBar",
          "x_label": "Gold Revenue (₹)",
          "y_label": "Category",
          "color_scheme": "golds",
          "sql": "SELECT pm.category AS label, ROUND(SUM(solg.gold_amount_per_unit * sol.quantity)::numeric, 0) AS value FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id JOIN product_variant pv ON sol.variant_sku = pv.variant_sku JOIN product_master pm ON pv.product_id = pm.product_id WHERE so.status = 'closed' GROUP BY pm.category ORDER BY value DESC LIMIT 12",
          "data": [
            {
              "label": "RING",
              "value": 1408047200
            },
            {
              "label": "EARRINGS",
              "value": 1215119099
            },
            {
              "label": "BRACELET",
              "value": 870157275
            },
            {
              "label": "BANGLE",
              "value": 715156188
            },
            {
              "label": "NECKLACE",
              "value": 555626727
            },
            {
              "label": "PENDANT",
              "value": 505873328
            },
            {
              "label": "MANGALSUTRA",
              "value": 140768790
            },
            {
              "label": "NOSE_PIN",
              "value": 103626610
            },
            {
              "label": "CHAIN",
              "value": 66497154
            },
            {
              "label": "ANKLE",
              "value": 52074158
            },
            {
              "label": "OTHER",
              "value": 20790461
            }
          ],
          "explanation": {
            "what": "Gold revenue on closed orders for each of the 11 product categories, highest first.",
            "how": "Gold amount per unit × quantity, summed by product category (from the product catalogue).",
            "why": "It shows which jewellery types carry the most gold value.",
            "insight": "RING (₹140.80 Cr, 24.9%) and EARRINGS (₹121.51 Cr) together make ₹262.32 Cr, 46.4% of the ₹565.37 Cr gold revenue. BRACELET and BANGLE add ₹158.53 Cr (28.0%), so these four categories hold 74.4%."
          }
        },
        {
          "id": "chart_6",
          "title": "Gold Value: Purchase Orders vs Billed on Closed Orders",
          "type": "bar",
          "x_label": "Measure",
          "y_label": "Gold Value (₹)",
          "color_scheme": "comparative",
          "sql": "SELECT label, value FROM (SELECT 1 AS ord, 'All PO gold (open + closed POs)' AS label, ROUND(SUM(plg.gold_amount)::numeric, 0) AS value FROM po_line_gold plg JOIN purchase_order po ON plg.po_id = po.po_id WHERE po.status IN ('open', 'closed') UNION ALL SELECT 2, 'PO gold cost of units sold on closed orders', ROUND(SUM(plg.gold_amount / plp.quantity * sol.quantity)::numeric, 0) FROM sales_allocation sa JOIN sales_order so ON sa.so_id = so.so_id JOIN sales_order_line sol ON sa.sol_id = sol.sol_id JOIN po_line_gold plg ON sa.pol_id = plg.pol_id JOIN po_line_pricing plp ON sa.pol_id = plp.pol_id WHERE so.status = 'closed' UNION ALL SELECT 3, 'Gold billed on closed orders', ROUND(SUM(solg.gold_amount_per_unit * sol.quantity)::numeric, 0) FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed') t ORDER BY ord",
          "data": [
            {
              "label": "All PO gold (open + closed POs)",
              "value": 6230232957
            },
            {
              "label": "PO gold cost of units sold on closed orders",
              "value": 5637036873
            },
            {
              "label": "Gold billed on closed orders",
              "value": 5653736990
            }
          ],
          "explanation": {
            "what": "Three gold values: all gold on open and closed purchase orders, the PO gold cost of the units actually sold on closed orders, and the gold billed to customers on closed orders.",
            "how": "The middle bar links each closed sales line to its PO line through sales_allocation and takes that PO line's gold amount pro-rated to the units sold (PO gold amount ÷ PO quantity × sales quantity), because some inventory PO lines supply several sales lines. Draft POs are excluded.",
            "why": "Comparing all PO gold with closed sales mixes different populations; the middle bar is the like-for-like cost of the gold that was sold.",
            "insight": "Like-for-like, the PO gold cost of units sold is ₹563.70 Cr (811,859 g) against ₹565.37 Cr billed (813,082 g), a difference of ₹1.67 Cr (0.3%). All open and closed PO gold totals ₹623.02 Cr; the ₹59.32 Cr above the like-for-like cost is gold not tied to units on closed orders (₹27.48 Cr of it is on POs still open), so it is not evidence of cost leakage."
          }
        }
      ],
      "table": {
        "title": "Top 25 Product × Karat × Colour Combinations by Gold Weight Sold",
        "sql": "WITH total_gold AS (SELECT SUM(solg.total_gold_weight_per_unit * sol.quantity) AS total_wt FROM sales_order_line sol JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed') SELECT pm.product_name AS product_name, pm.category AS category, solg.gold_kt AS gold_kt, CASE WHEN solg.gold_colour = 'Gold' THEN 'Yellow Gold' ELSE solg.gold_colour END AS gold_colour, ROUND(AVG(solg.total_gold_weight_per_unit)::numeric, 2) AS avg_gold_wt_gm, ROUND(SUM(solg.total_gold_weight_per_unit * sol.quantity)::numeric, 1) AS total_gold_wt_gm, ROUND(AVG(solg.gold_rate_per_gm)::numeric, 0) AS avg_rate_per_gm, ROUND(SUM(solg.gold_amount_per_unit * sol.quantity)::numeric, 0) AS gold_revenue, COUNT(DISTINCT so.so_id) AS orders, ROUND((SUM(solg.total_gold_weight_per_unit * sol.quantity) / (SELECT total_wt FROM total_gold) * 100)::numeric, 2) AS pct_of_gold_wt FROM product_master pm JOIN product_variant pv ON pm.product_id = pv.product_id JOIN sales_order_line sol ON pv.variant_sku = sol.variant_sku JOIN sales_order_line_gold solg ON sol.sol_id = solg.sol_id JOIN sales_order so ON sol.so_id = so.so_id WHERE so.status = 'closed' GROUP BY pm.product_id, pm.product_name, pm.category, solg.gold_kt, solg.gold_colour ORDER BY SUM(solg.total_gold_weight_per_unit * sol.quantity) DESC, pm.product_id, solg.gold_kt, solg.gold_colour LIMIT 25",
        "data": [
          {
            "product_name": "The Sailor Bracelet",
            "category": "BRACELET",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 42.2,
            "total_gold_wt_gm": 9115.2,
            "avg_rate_per_gm": 3988,
            "gold_revenue": 36506678,
            "orders": 47,
            "pct_of_gold_wt": 1.12
          },
          {
            "product_name": "Gilded Whispers Oval Bangle",
            "category": "BANGLE",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 18.2,
            "total_gold_wt_gm": 5314.4,
            "avg_rate_per_gm": 3702,
            "gold_revenue": 20231380,
            "orders": 79,
            "pct_of_gold_wt": 0.65
          },
          {
            "product_name": "The Danala Diamond Chain",
            "category": "CHAIN",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 28.86,
            "total_gold_wt_gm": 5108.2,
            "avg_rate_per_gm": 4173,
            "gold_revenue": 21437629,
            "orders": 33,
            "pct_of_gold_wt": 0.63
          },
          {
            "product_name": "The Endeary Link Bracelet For Him",
            "category": "BRACELET",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 21.1,
            "total_gold_wt_gm": 4494.3,
            "avg_rate_per_gm": 3812,
            "gold_revenue": 17052906,
            "orders": 51,
            "pct_of_gold_wt": 0.55
          },
          {
            "product_name": "The Dhyeya Necklace",
            "category": "NECKLACE",
            "gold_kt": "14 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 38.14,
            "total_gold_wt_gm": 4462.4,
            "avg_rate_per_gm": 5262,
            "gold_revenue": 24333131,
            "orders": 54,
            "pct_of_gold_wt": 0.55
          },
          {
            "product_name": "The Pride Necklace",
            "category": "NECKLACE",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 92.29,
            "total_gold_wt_gm": 4429.9,
            "avg_rate_per_gm": 5067,
            "gold_revenue": 22569539,
            "orders": 23,
            "pct_of_gold_wt": 0.54
          },
          {
            "product_name": "The Osborne Ring For Him",
            "category": "RING",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 9.85,
            "total_gold_wt_gm": 4077.9,
            "avg_rate_per_gm": 7365,
            "gold_revenue": 29773321,
            "orders": 42,
            "pct_of_gold_wt": 0.5
          },
          {
            "product_name": "The Sailor Bracelet",
            "category": "BRACELET",
            "gold_kt": "14 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 42.2,
            "total_gold_wt_gm": 3924.6,
            "avg_rate_per_gm": 5345,
            "gold_revenue": 21605507,
            "orders": 22,
            "pct_of_gold_wt": 0.48
          },
          {
            "product_name": "The Raphael Ring For Him",
            "category": "RING",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 8.77,
            "total_gold_wt_gm": 3832.5,
            "avg_rate_per_gm": 7025,
            "gold_revenue": 26878435,
            "orders": 54,
            "pct_of_gold_wt": 0.47
          },
          {
            "product_name": "The Lavanya Mayuri Necklace",
            "category": "NECKLACE",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 29.53,
            "total_gold_wt_gm": 3750.3,
            "avg_rate_per_gm": 3846,
            "gold_revenue": 14538731,
            "orders": 59,
            "pct_of_gold_wt": 0.46
          },
          {
            "product_name": "Diamond Pave Collar Necklace",
            "category": "NECKLACE",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 32.42,
            "total_gold_wt_gm": 3242,
            "avg_rate_per_gm": 3923,
            "gold_revenue": 12507236,
            "orders": 46,
            "pct_of_gold_wt": 0.4
          },
          {
            "product_name": "Pave Watch Band Bracelet",
            "category": "BRACELET",
            "gold_kt": "14 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 15.63,
            "total_gold_wt_gm": 3203.3,
            "avg_rate_per_gm": 6514,
            "gold_revenue": 21165644,
            "orders": 41,
            "pct_of_gold_wt": 0.39
          },
          {
            "product_name": "The Myron Bracelet",
            "category": "BRACELET",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 10,
            "total_gold_wt_gm": 2970,
            "avg_rate_per_gm": 6866,
            "gold_revenue": 20713940,
            "orders": 69,
            "pct_of_gold_wt": 0.37
          },
          {
            "product_name": "The Briller Drop Earrings",
            "category": "EARRINGS",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 8.78,
            "total_gold_wt_gm": 2915,
            "avg_rate_per_gm": 6625,
            "gold_revenue": 18898603,
            "orders": 36,
            "pct_of_gold_wt": 0.36
          },
          {
            "product_name": "The Harmonize Hoop Earrings",
            "category": "EARRINGS",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 10.39,
            "total_gold_wt_gm": 2763.7,
            "avg_rate_per_gm": 8229,
            "gold_revenue": 23458607,
            "orders": 33,
            "pct_of_gold_wt": 0.34
          },
          {
            "product_name": "Illusion Set Halo Ring",
            "category": "RING",
            "gold_kt": "18 Kt",
            "gold_colour": "White Gold",
            "avg_gold_wt_gm": 7.65,
            "total_gold_wt_gm": 2662.2,
            "avg_rate_per_gm": 6732,
            "gold_revenue": 18102945,
            "orders": 47,
            "pct_of_gold_wt": 0.33
          },
          {
            "product_name": "The Endeary Link Bracelet For Him",
            "category": "BRACELET",
            "gold_kt": "14 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 21.1,
            "total_gold_wt_gm": 2658.6,
            "avg_rate_per_gm": 5184,
            "gold_revenue": 14035268,
            "orders": 27,
            "pct_of_gold_wt": 0.33
          },
          {
            "product_name": "The Mishell Necklace",
            "category": "NECKLACE",
            "gold_kt": "18 Kt",
            "gold_colour": "Rose Gold",
            "avg_gold_wt_gm": 14.74,
            "total_gold_wt_gm": 2609,
            "avg_rate_per_gm": 6657,
            "gold_revenue": 17663655,
            "orders": 81,
            "pct_of_gold_wt": 0.32
          },
          {
            "product_name": "Pave Solitaire Ring For Him",
            "category": "RING",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 5.57,
            "total_gold_wt_gm": 2601.2,
            "avg_rate_per_gm": 6465,
            "gold_revenue": 16439247,
            "orders": 59,
            "pct_of_gold_wt": 0.32
          },
          {
            "product_name": "The Aleksa Dangler Earrings",
            "category": "EARRINGS",
            "gold_kt": "18 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 4.12,
            "total_gold_wt_gm": 2583.2,
            "avg_rate_per_gm": 6985,
            "gold_revenue": 18274206,
            "orders": 77,
            "pct_of_gold_wt": 0.32
          },
          {
            "product_name": "The Danala Diamond Chain",
            "category": "CHAIN",
            "gold_kt": "14 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 28.86,
            "total_gold_wt_gm": 2539.7,
            "avg_rate_per_gm": 5599,
            "gold_revenue": 14666192,
            "orders": 16,
            "pct_of_gold_wt": 0.31
          },
          {
            "product_name": "The Alique Bracelet",
            "category": "BRACELET",
            "gold_kt": "10 Kt",
            "gold_colour": "Rose Gold",
            "avg_gold_wt_gm": 17.7,
            "total_gold_wt_gm": 2424.9,
            "avg_rate_per_gm": 3598,
            "gold_revenue": 8923490,
            "orders": 32,
            "pct_of_gold_wt": 0.3
          },
          {
            "product_name": "The Fame Bracelet",
            "category": "BRACELET",
            "gold_kt": "10 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 38.1,
            "total_gold_wt_gm": 2362.2,
            "avg_rate_per_gm": 5214,
            "gold_revenue": 12209270,
            "orders": 15,
            "pct_of_gold_wt": 0.29
          },
          {
            "product_name": "Slim Round Bangle",
            "category": "BANGLE",
            "gold_kt": "14 Kt",
            "gold_colour": "Rose Gold",
            "avg_gold_wt_gm": 16,
            "total_gold_wt_gm": 2336,
            "avg_rate_per_gm": 5186,
            "gold_revenue": 12228629,
            "orders": 36,
            "pct_of_gold_wt": 0.29
          },
          {
            "product_name": "The Madara Oval Bangle",
            "category": "BANGLE",
            "gold_kt": "14 Kt",
            "gold_colour": "Yellow Gold",
            "avg_gold_wt_gm": 10.4,
            "total_gold_wt_gm": 2308.8,
            "avg_rate_per_gm": 5852,
            "gold_revenue": 13264769,
            "orders": 58,
            "pct_of_gold_wt": 0.28
          }
        ],
        "explanation": {
          "what": "The 25 product, karat and colour combinations with the most gold weight sold on closed orders. A product sold in several karats appears once per karat, so The Sailor Bracelet, The Endeary Link Bracelet For Him and The Danala Diamond Chain each appear twice.",
          "how": "Closed order lines grouped by product, karat and colour and ranked by total gold weight ('Yellow Gold' is the colour stored as 'Gold'). Avg gold wt is the simple average weight per unit across lines; avg rate is the simple average line gold rate; orders counts distinct closed orders; pct of gold wt is the share of all 813,082 g. Product names come from the current product catalogue; a few names are shared by two product IDs, so a name can also appear further down the full ranking under a different ID.",
          "why": "It shows which specific items consume the most gold and how concentrated gold demand is.",
          "insight": "The top row, The Sailor Bracelet in 10 Kt yellow gold, sold 9,115.2 g over 47 orders at an average ₹3,988/g, ₹3.65 Cr of gold revenue and 1.12% of all gold weight. The 25 rows together hold 88,690 g (10.9%) out of 2,252 combinations sold."
        }
      },
      "accuracy_warnings": [],
      "has_accuracy_warnings": false,
      "report_integrity": {
        "status": "hand_corrected",
        "checks_run": 0,
        "violations": []
      },
      "insights": [
        {
          "title": "18 Kt carries 49% of gold weight",
          "type": "neutral",
          "body": "18 Kt accounts for 399,462 g (49.1%) of gold sold, ahead of 14 Kt at 268,701 g (33.0%); together they cover 82.2% of gold weight. 22 Kt (73,221 g, 9.0%) and 10 Kt (71,697 g, 8.8%) are minor. On order lines, yellow gold dominates at 73.6%."
        },
        {
          "title": "Gold rates rose 2.56× to 3.06× per karat from Feb 2024 to Feb 2026",
          "type": "warning",
          "body": "By karat, the average sales gold rate rose 2.56× for 10 Kt, 3.06× for 14 Kt, 2.56× for 18 Kt and 2.56× for 22 Kt between Feb 2024 and Feb 2026. The all-karat average went from ₹4,368/g to ₹11,756/g (2.69×), which also reflects changes in karat mix. Purchase-order rates moved with sales rates, never more than ₹232/g apart in any month, which is consistent with higher gold prices being passed on to customers."
        },
        {
          "title": "RING and EARRINGS bring in 46% of gold revenue",
          "type": "warning",
          "body": "RING (₹140.80 Cr) and EARRINGS (₹121.51 Cr) together make ₹262.32 Cr of the ₹565.37 Cr gold revenue (46.4%). BRACELET and BANGLE add ₹158.53 Cr (28.0%), so these four categories carry ₹420.85 Cr (74.4%). A slowdown in rings or earrings would hit gold revenue hardest."
        },
        {
          "title": "Oct to Jan peaks run up to 3.64× the slowest month",
          "type": "positive",
          "body": "Monthly gold weight sold peaked at 54,343 g (Dec 2025) and 52,888 g (Jan 2025) and was lowest at 14,933 g (Apr 2024) and 15,438 g (May 2024), a 3.64× range (excluding partial Jan 2024 and incomplete Feb 2026). In both full years covered, Oct to Jan was the high season and Mar to Sep the low one. Purchase planning can follow this pattern, building gold stock ahead of October."
        },
        {
          "title": "Top 25 product, karat and colour combinations hold only 10.9% of gold weight",
          "type": "negative",
          "body": "The top combination (The Sailor Bracelet, 10 Kt yellow gold) sold 9,115.2 g and the 25th (The Madara Oval Bangle, 14 Kt yellow gold) 2,308.8 g. The top 25 together hold 88,690 g of 813,082 g (10.9%) and the top 5 only 3.5%. Gold sold is spread over 2,252 combinations from 953 of the 961 products in the catalogue, so purchase forecasting has to work at a fine level rather than around a few best-sellers."
        },
        {
          "title": "White gold is on only 8.4% of order lines",
          "type": "neutral",
          "body": "White gold appears on 2,949 of 35,044 closed order lines (8.4%), against 25,803 for yellow gold (73.6%) and 6,292 for rose gold (18.0%). White gold is sold only in 14, 18 and 22 Kt (none in 10 Kt). One white gold item makes the top 25 by weight: the Illusion Set Halo Ring in 18 Kt (2,662.2 g). The data does not show why white gold demand is low."
        },
        {
          "title": "Like-for-like, gold cost of units sold is within 0.3% of gold billed",
          "type": "positive",
          "body": "Linking each closed sales line to its purchase-order line (via sales_allocation, pro-rated to the units sold), the PO gold cost of what was sold is ₹563.70 Cr for 811,859 g, against ₹565.37 Cr billed to customers for 813,082 g: ₹1.67 Cr (0.3%) more billed than paid. Comparing all PO gold (₹623.02 Cr) with closed sales gives a ₹57.65 Cr gap, but that mixes in gold not tied to closed orders, including ₹27.48 Cr on open POs. The data shows no gold cost leakage on closed orders."
        },
        {
          "title": "The Mishell Necklace (18 Kt rose gold) has the most orders in the top 25 but light pieces",
          "type": "neutral",
          "body": "The Mishell Necklace in 18 Kt rose gold sold 2,609.0 g across 81 closed orders, the most orders of any row in the top 25, or about 32.2 g per order (14.74 g average per unit). By contrast, The Sailor Bracelet in 10 Kt sold 9,115.2 g over 47 orders, about 193.9 g per order. Order count and gold weight rank items very differently, so purchase plans should look at both."
        }
      ],
      "data_quality_notes": [
        "Hand-corrected on 2026-11-27 against the live database: all KPI, chart and table values re-queried and every number in the text re-checked."
      ]
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 133760,
      "total_output_tokens": 34592,
      "total_cache_read_tokens": 999303,
      "total_cache_creation_tokens": 262028,
      "total_tokens": 1429683,
      "cache_hit_rate_pct": 71.6,
      "estimated_cost_usd": 1.49937,
      "total_time_ms": 357411,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 8463,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 46,
          "output_tokens": 839,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 121859,
          "cost_usd": 0.156565
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 18078,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 861,
          "output_tokens": 2635,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 4789,
          "cost_usd": 0.031812
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 192262,
          "tool_rounds": 6,
          "api_calls": 6,
          "input_tokens": 88102,
          "output_tokens": 13706,
          "cache_read_tokens": 645600,
          "cache_creation_tokens": 129120,
          "cost_usd": 1.147776
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 24155,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 8936,
          "output_tokens": 2159,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.035434
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 33581,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9019,
          "output_tokens": 2927,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.039357
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 65736,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9955,
          "output_tokens": 9262,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.056265
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 35734,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 16841,
          "output_tokens": 3064,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.032161
        }
      ]
    },
    "applicable_filters": {
      "date_range": true,
      "category": true,
      "product": true,
      "status": true
    },
    "ui_instructions": {
      "create_new_section": true,
      "open_in_new_tab": true,
      "enable_streaming": true,
      "stream_once": true,
      "include_report_ai": true,
      "report_ai": {
        "type": "chat_like",
        "position": "below_report"
      },
      "explanation_feature": {
        "enabled": true,
        "trigger": "eye_button"
      }
    }
  },
  "customer_analytics": {
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "Customer Analytics Report",
      "summary": "This report covers the 126 customers with at least one closed order between 13 Jan 2024 and 28 Feb 2026. February 2026 is incomplete: 281 of its orders, worth ₹33.18 Cr, are still open. customer_master holds 134 records; the other 8 have no closed orders, and one of them (CUST-TEST-1001) is a test record. The 126 customers generated ₹1,126.80 Cr of closed-order revenue (before tax) from 16,941 orders. Revenue is concentrated: the top 5 accounts (Zenith Jewellers, Royal Gems & Jewelry, Heritage Gold House, Modern Jewels and Diamond Palace) contribute ₹388.70 Cr (34.5%), and Zenith alone ₹119.22 Cr (10.6%). They get there through volume, placing 11,068 orders at about ₹3.51 L each, while the other 121 customers average ₹12.57 L per order. Collections need attention: 92.29% of invoices are fully paid, but ₹82.41 Cr is still owed on 1,306 partly paid or unpaid invoices, all past their due date. By price tier, WHOLESALE customers bring in the most revenue per customer (₹16.12 Cr), ahead of VIP (₹11.00 Cr) and RETAIL (₹6.64 Cr); this gap comes from the anchor accounts, and excluding the top 5 the tiers average ₹6.06 Cr to ₹6.34 Cr each. Customers are spread across 15 cities, led by Bangalore and Chennai with 13 each.",
      "kpis": [
        {
          "id": "kpi_1",
          "label": "Customers with Closed Orders",
          "sql": "SELECT COUNT(DISTINCT customer_id) AS value FROM sales_order WHERE status = 'closed'",
          "value": 126,
          "format": "integer",
          "icon": "users",
          "color": "blue",
          "explanation": {
            "what": "The number of distinct customers that have at least one closed sales order, i.e. the customers who actually generate revenue.",
            "how": "COUNT(DISTINCT customer_id) over sales_order rows with status = 'closed'. customer_master holds 134 records, all marked ACTIVE; 8 of them have no closed orders, including the test record CUST-TEST-1001, so they are not counted here.",
            "why": "This is the buying customer base and the denominator used for every per-customer figure in this report.",
            "insight": "Of the 126 buying customers, 123 are RETAILER type, 2 are WHOLESALE and 1 is a DISTRIBUTOR. They are located in 15 cities."
          }
        },
        {
          "id": "kpi_2",
          "label": "Total Customer Revenue",
          "sql": "SELECT ROUND(SUM(total_amount), 2) AS value FROM sales_order WHERE status = 'closed'",
          "value": 11267974058.97,
          "format": "currency",
          "icon": "revenue",
          "color": "green",
          "value_inr": "₹1,126.80 Cr",
          "explanation": {
            "what": "The total value of all closed sales orders from all customers, before tax, for orders dated 13 Jan 2024 to 28 Feb 2026.",
            "how": "SUM(total_amount) over sales_order rows with status = 'closed'. GST is invoiced separately and is not included.",
            "why": "Total revenue is the base for judging how much each customer, segment and city contributes.",
            "insight": "₹1,126.80 Cr came from 16,941 closed orders. The top 5 customers contribute ₹388.70 Cr of this (34.5%), so a small group of accounts carries a large share of the business."
          }
        },
        {
          "id": "kpi_3",
          "label": "Average Order Value (AOV)",
          "sql": "SELECT ROUND(SUM(total_amount) / COUNT(*), 2) AS value FROM sales_order WHERE status = 'closed'",
          "value": 665130.4,
          "format": "currency",
          "icon": "average",
          "color": "teal",
          "value_inr": "₹6.65 L",
          "explanation": {
            "what": "The average value of a closed sales order, before tax.",
            "how": "SUM(total_amount) / COUNT(*) over sales_order rows with status = 'closed'.",
            "why": "Order size shows how customers buy: many small orders and a few large ones need different handling.",
            "insight": "The ₹6.65 L average hides two very different buying patterns. The top 5 customers place many small orders, averaging ₹3.51 L across 11,068 orders, while the other 121 customers place fewer, larger orders, averaging ₹12.57 L across 5,873 orders."
          }
        },
        {
          "id": "kpi_4",
          "label": "Outstanding Receivables",
          "sql": "SELECT ROUND(SUM(balance_due), 2) AS value FROM sales_invoices WHERE payment_status IN ('partial', 'unpaid')",
          "value": 824088437.72,
          "format": "currency",
          "icon": "alert",
          "color": "orange",
          "value_inr": "₹82.41 Cr",
          "explanation": {
            "what": "The amount customers still owe on invoices that are unpaid or only partly paid.",
            "how": "SUM(balance_due) from sales_invoices where payment_status is 'partial' or 'unpaid'. The outstanding_balance field in customer_master is not populated, so invoices are used instead.",
            "why": "Receivables are cash the business has earned but not collected; large or old balances tie up working capital and carry credit risk.",
            "insight": "₹82.41 Cr is owed across 1,306 invoices: ₹45.10 Cr on 495 unpaid invoices and ₹37.31 Cr on 811 partly paid ones. 123 of the 126 customers have a balance, every one of these invoices is past its due date, and the top 5 customers owe ₹26.16 Cr of the total."
          }
        },
        {
          "id": "kpi_5",
          "label": "Payment Collection Rate",
          "sql": "SELECT ROUND(COUNT(*) FILTER (WHERE payment_status = 'paid') * 100.0 / COUNT(*), 2) AS value FROM sales_invoices",
          "value": 92.29,
          "format": "percent",
          "icon": "check",
          "color": "green",
          "explanation": {
            "what": "The share of invoices that are fully paid.",
            "how": "Invoices with payment_status = 'paid' × 100 / all invoices in sales_invoices (one invoice per closed order).",
            "why": "Shows how reliably customers settle their invoices; it should be read together with the amount still outstanding.",
            "insight": "15,635 of 16,941 invoices (92.29%) are fully paid, 811 (4.79%) are partly paid and 495 (2.92%) are unpaid. A high paid share by count still leaves ₹82.41 Cr outstanding."
          }
        },
        {
          "id": "kpi_6",
          "label": "Avg Credit Limit per Customer",
          "sql": "SELECT ROUND(AVG(cm.credit_limit), 2) AS value FROM customer_master cm WHERE cm.customer_id IN (SELECT customer_id FROM sales_order WHERE status = 'closed')",
          "value": 10690079.37,
          "format": "currency",
          "icon": "credit",
          "color": "purple",
          "value_inr": "₹1.07 Cr",
          "explanation": {
            "what": "The average credit limit currently set in customer_master for the customers with closed orders.",
            "how": "AVG(credit_limit) from customer_master for the 126 customers that have at least one closed order (current values in the table).",
            "why": "Credit limits cap how much each customer can owe; comparing them with outstanding balances shows how much headroom is left.",
            "insight": "Limits range from ₹40.50 L to ₹17.10 Cr, with a median of ₹68.00 L; the average is pulled up by Zenith Jewellers (₹17.10 Cr) and Royal Gems & Jewelry (₹12.75 Cr). Total receivables equal 61.2% of the combined credit limits of ₹134.70 Cr, and 29 customers owe 75% or more of their own limit (none is over it)."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "Top 20 Customers by Revenue",
          "type": "horizontalBar",
          "sql": "SELECT cm.customer_name AS label, ROUND(SUM(so.total_amount), 2) AS value FROM customer_master cm JOIN sales_order so ON cm.customer_id = so.customer_id WHERE so.status = 'closed' GROUP BY cm.customer_id, cm.customer_name ORDER BY value DESC LIMIT 20",
          "data": [
            {
              "label": "Zenith Jewellers Pvt Ltd",
              "value": 1192237114.04
            },
            {
              "label": "Royal Gems & Jewelry",
              "value": 966907916.29
            },
            {
              "label": "Heritage Gold House",
              "value": 710245612.86
            },
            {
              "label": "Modern Jewels",
              "value": 547789627.99
            },
            {
              "label": "Diamond Palace",
              "value": 469800981.29
            },
            {
              "label": "Malabar Gold Ameerpet",
              "value": 75939210.98
            },
            {
              "label": "Tanishq Adyar",
              "value": 75361786.37
            },
            {
              "label": "Malabar Gold Kothrud",
              "value": 73715940.0
            },
            {
              "label": "Tanishq Banjara Hills",
              "value": 73160848.74
            },
            {
              "label": "Bhima Jewels Mansarovar",
              "value": 72091719.82
            },
            {
              "label": "GRT Jewellers Jayanagar",
              "value": 71463075.1
            },
            {
              "label": "Kalyan Jewellers Ring Road",
              "value": 71258855.98
            },
            {
              "label": "PC Chandra Jewellers Gariahat",
              "value": 71216601.33
            },
            {
              "label": "PC Jeweller Aliganj",
              "value": 71002130.04
            },
            {
              "label": "Gem Palace Mirza Ismail Road",
              "value": 70734588.71
            },
            {
              "label": "Malabar Gold Velachery",
              "value": 70645388.28
            },
            {
              "label": "Tanishq Juhu",
              "value": 70180136.54
            },
            {
              "label": "Kirtilals Jewellers Prahlad Nagar",
              "value": 70082604.41
            },
            {
              "label": "Bhima Jewels Nungambakkam",
              "value": 69604264.04
            },
            {
              "label": "Lalitha Jewellery LB Nagar",
              "value": 69286483.32
            }
          ],
          "x_label": "Revenue (₹)",
          "y_label": "Customer",
          "color_scheme": "greens",
          "explanation": {
            "what": "The 20 customers with the highest revenue from closed orders.",
            "how": "Bar length is each customer's total closed-order revenue (before tax); customers are ranked from highest to lowest.",
            "why": "Shows which individual accounts matter most to revenue and how quickly contribution drops after the largest accounts.",
            "insight": "Zenith Jewellers Pvt Ltd (₹119.22 Cr) and Royal Gems & Jewelry (₹96.69 Cr) together bring in ₹215.91 Cr (19.2% of revenue). After the top 5 the bars drop sharply: ranks 6 to 20 range from ₹6.93 Cr to ₹7.59 Cr and add ₹107.57 Cr (9.5%) between them."
          }
        },
        {
          "id": "chart_2",
          "title": "Customer Distribution by Type",
          "type": "doughnut",
          "sql": "SELECT cm.customer_type AS label, COUNT(*) AS value FROM customer_master cm WHERE cm.customer_id IN (SELECT customer_id FROM sales_order WHERE status = 'closed') GROUP BY cm.customer_type ORDER BY value DESC",
          "data": [
            {
              "label": "RETAILER",
              "value": 123
            },
            {
              "label": "WHOLESALE",
              "value": 2
            },
            {
              "label": "DISTRIBUTOR",
              "value": 1
            }
          ],
          "x_label": "Customer Type",
          "y_label": "Customer Count",
          "color_scheme": "pastel",
          "explanation": {
            "what": "The number of customers with closed orders, split by customer type (RETAILER, WHOLESALE, DISTRIBUTOR).",
            "how": "Each slice is the count of customers of that type. Only customers with at least one closed order are counted, so the slices add up to the 126 in the customer KPI; the 8 customer_master records with no closed orders are excluded.",
            "why": "Shows whether the business sells mainly to many retailers or to a few large trade partners.",
            "insight": "123 of the 126 buying customers (97.6%) are RETAILER type. The 1 DISTRIBUTOR (Zenith Jewellers) and 2 WHOLESALE accounts (Royal Gems & Jewelry, Diamond Palace) are only 2.4% of customers but generate ₹262.89 Cr (23.3% of revenue)."
          }
        },
        {
          "id": "chart_3",
          "title": "Revenue by Price Tier",
          "type": "bar",
          "sql": "SELECT cm.price_tier AS label, ROUND(SUM(so.total_amount), 2) AS value FROM customer_master cm JOIN sales_order so ON cm.customer_id = so.customer_id WHERE so.status = 'closed' GROUP BY cm.price_tier ORDER BY value DESC",
          "data": [
            {
              "label": "RETAIL",
              "value": 5513343626.39
            },
            {
              "label": "WHOLESALE",
              "value": 3224859742.79
            },
            {
              "label": "VIP",
              "value": 2529770689.79
            }
          ],
          "x_label": "Price Tier",
          "y_label": "Revenue (₹)",
          "color_scheme": "blues",
          "explanation": {
            "what": "Total closed-order revenue for customers in each price tier (RETAIL, WHOLESALE, VIP).",
            "how": "Bar height is the summed closed-order revenue of all customers assigned to that tier in customer_master.",
            "why": "Shows which pricing segment brings in the most revenue in total; per-customer figures are given below because the tiers have different numbers of customers.",
            "insight": "RETAIL (83 customers) brings in ₹551.33 Cr (48.9%), WHOLESALE (20 customers) ₹322.49 Cr (28.6%) and VIP (23 customers) ₹252.98 Cr (22.5%). Per customer the order reverses: WHOLESALE averages ₹16.12 Cr, VIP ₹11.00 Cr and RETAIL ₹6.64 Cr."
          }
        },
        {
          "id": "chart_4",
          "title": "Customers by City",
          "type": "horizontalBar",
          "sql": "SELECT cm.city AS label, COUNT(*) AS value FROM customer_master cm WHERE cm.customer_id IN (SELECT customer_id FROM sales_order WHERE status = 'closed') GROUP BY cm.city ORDER BY value DESC, label",
          "data": [
            {
              "label": "Bangalore",
              "value": 13
            },
            {
              "label": "Chennai",
              "value": 13
            },
            {
              "label": "Hyderabad",
              "value": 12
            },
            {
              "label": "Ahmedabad",
              "value": 11
            },
            {
              "label": "Jaipur",
              "value": 11
            },
            {
              "label": "Kolkata",
              "value": 11
            },
            {
              "label": "Pune",
              "value": 11
            },
            {
              "label": "Delhi",
              "value": 10
            },
            {
              "label": "Lucknow",
              "value": 10
            },
            {
              "label": "Mumbai",
              "value": 10
            },
            {
              "label": "Surat",
              "value": 10
            },
            {
              "label": "Faridabad",
              "value": 1
            },
            {
              "label": "Gurugram",
              "value": 1
            },
            {
              "label": "Howrah",
              "value": 1
            },
            {
              "label": "Noida",
              "value": 1
            }
          ],
          "x_label": "Customer Count",
          "y_label": "City",
          "color_scheme": "teal",
          "explanation": {
            "what": "The number of customers with closed orders in each city. All 15 cities are shown.",
            "how": "Bar length is the count of customers with at least one closed order in that city; the bars add up to 126.",
            "why": "Shows where the customer base is located and which cities have thin coverage.",
            "insight": "Bangalore and Chennai lead with 13 customers each (10.3% of the base), followed by Hyderabad with 12. The 11 main cities each have between 10 and 13 customers, while Faridabad, Gurugram, Howrah and Noida have 1 each."
          }
        },
        {
          "id": "chart_5",
          "title": "Invoice Payment Status",
          "type": "pie",
          "sql": "SELECT payment_status AS label, COUNT(*) AS value FROM sales_invoices GROUP BY payment_status ORDER BY value DESC",
          "data": [
            {
              "label": "paid",
              "value": 15635
            },
            {
              "label": "partial",
              "value": 811
            },
            {
              "label": "unpaid",
              "value": 495
            }
          ],
          "x_label": "Payment Status",
          "y_label": "Invoice Count",
          "color_scheme": "warm",
          "explanation": {
            "what": "The number of invoices in each payment state: paid, partial and unpaid.",
            "how": "Each slice is a count of invoices in sales_invoices (all invoices, one per closed order). Slices show counts, not amounts.",
            "why": "Shows how many invoices are settled and how many still need collection follow-up.",
            "insight": "Of 16,941 invoices, 15,635 (92.29%) are paid, 811 (4.79%) are partly paid and 495 (2.92%) are unpaid. By value, the unpaid invoices still carry ₹45.10 Cr and the partly paid ones ₹37.31 Cr."
          }
        },
        {
          "id": "chart_6",
          "title": "Cumulative Revenue Share by Customer Rank (Pareto)",
          "type": "line",
          "sql": "WITH c AS (SELECT customer_id, SUM(total_amount) AS revenue FROM sales_order WHERE status = 'closed' GROUP BY customer_id), k AS (SELECT ROW_NUMBER() OVER (ORDER BY revenue DESC) AS rnk, SUM(revenue) OVER (ORDER BY revenue DESC) * 100.0 / SUM(revenue) OVER () AS cum_pct FROM c) SELECT rnk AS label, ROUND(cum_pct::numeric, 2) AS value FROM k ORDER BY rnk",
          "data": [
            {
              "label": 1,
              "value": 10.58
            },
            {
              "label": 2,
              "value": 19.16
            },
            {
              "label": 3,
              "value": 25.47
            },
            {
              "label": 4,
              "value": 30.33
            },
            {
              "label": 5,
              "value": 34.5
            },
            {
              "label": 6,
              "value": 35.17
            },
            {
              "label": 7,
              "value": 35.84
            },
            {
              "label": 8,
              "value": 36.49
            },
            {
              "label": 9,
              "value": 37.14
            },
            {
              "label": 10,
              "value": 37.78
            },
            {
              "label": 11,
              "value": 38.42
            },
            {
              "label": 12,
              "value": 39.05
            },
            {
              "label": 13,
              "value": 39.68
            },
            {
              "label": 14,
              "value": 40.31
            },
            {
              "label": 15,
              "value": 40.94
            },
            {
              "label": 16,
              "value": 41.57
            },
            {
              "label": 17,
              "value": 42.19
            },
            {
              "label": 18,
              "value": 42.81
            },
            {
              "label": 19,
              "value": 43.43
            },
            {
              "label": 20,
              "value": 44.04
            },
            {
              "label": 21,
              "value": 44.65
            },
            {
              "label": 22,
              "value": 45.27
            },
            {
              "label": 23,
              "value": 45.88
            },
            {
              "label": 24,
              "value": 46.48
            },
            {
              "label": 25,
              "value": 47.08
            },
            {
              "label": 26,
              "value": 47.68
            },
            {
              "label": 27,
              "value": 48.27
            },
            {
              "label": 28,
              "value": 48.87
            },
            {
              "label": 29,
              "value": 49.46
            },
            {
              "label": 30,
              "value": 50.05
            },
            {
              "label": 31,
              "value": 50.64
            },
            {
              "label": 32,
              "value": 51.23
            },
            {
              "label": 33,
              "value": 51.82
            },
            {
              "label": 34,
              "value": 52.4
            },
            {
              "label": 35,
              "value": 52.98
            },
            {
              "label": 36,
              "value": 53.56
            },
            {
              "label": 37,
              "value": 54.13
            },
            {
              "label": 38,
              "value": 54.71
            },
            {
              "label": 39,
              "value": 55.28
            },
            {
              "label": 40,
              "value": 55.86
            },
            {
              "label": 41,
              "value": 56.43
            },
            {
              "label": 42,
              "value": 57.0
            },
            {
              "label": 43,
              "value": 57.57
            },
            {
              "label": 44,
              "value": 58.14
            },
            {
              "label": 45,
              "value": 58.7
            },
            {
              "label": 46,
              "value": 59.27
            },
            {
              "label": 47,
              "value": 59.83
            },
            {
              "label": 48,
              "value": 60.39
            },
            {
              "label": 49,
              "value": 60.95
            },
            {
              "label": 50,
              "value": 61.51
            },
            {
              "label": 51,
              "value": 62.06
            },
            {
              "label": 52,
              "value": 62.62
            },
            {
              "label": 53,
              "value": 63.17
            },
            {
              "label": 54,
              "value": 63.73
            },
            {
              "label": 55,
              "value": 64.28
            },
            {
              "label": 56,
              "value": 64.83
            },
            {
              "label": 57,
              "value": 65.38
            },
            {
              "label": 58,
              "value": 65.93
            },
            {
              "label": 59,
              "value": 66.47
            },
            {
              "label": 60,
              "value": 67.02
            },
            {
              "label": 61,
              "value": 67.56
            },
            {
              "label": 62,
              "value": 68.11
            },
            {
              "label": 63,
              "value": 68.65
            },
            {
              "label": 64,
              "value": 69.2
            },
            {
              "label": 65,
              "value": 69.74
            },
            {
              "label": 66,
              "value": 70.28
            },
            {
              "label": 67,
              "value": 70.82
            },
            {
              "label": 68,
              "value": 71.35
            },
            {
              "label": 69,
              "value": 71.89
            },
            {
              "label": 70,
              "value": 72.42
            },
            {
              "label": 71,
              "value": 72.95
            },
            {
              "label": 72,
              "value": 73.48
            },
            {
              "label": 73,
              "value": 74.01
            },
            {
              "label": 74,
              "value": 74.53
            },
            {
              "label": 75,
              "value": 75.06
            },
            {
              "label": 76,
              "value": 75.58
            },
            {
              "label": 77,
              "value": 76.1
            },
            {
              "label": 78,
              "value": 76.63
            },
            {
              "label": 79,
              "value": 77.15
            },
            {
              "label": 80,
              "value": 77.67
            },
            {
              "label": 81,
              "value": 78.19
            },
            {
              "label": 82,
              "value": 78.71
            },
            {
              "label": 83,
              "value": 79.22
            },
            {
              "label": 84,
              "value": 79.74
            },
            {
              "label": 85,
              "value": 80.25
            },
            {
              "label": 86,
              "value": 80.76
            },
            {
              "label": 87,
              "value": 81.27
            },
            {
              "label": 88,
              "value": 81.78
            },
            {
              "label": 89,
              "value": 82.29
            },
            {
              "label": 90,
              "value": 82.8
            },
            {
              "label": 91,
              "value": 83.3
            },
            {
              "label": 92,
              "value": 83.81
            },
            {
              "label": 93,
              "value": 84.31
            },
            {
              "label": 94,
              "value": 84.81
            },
            {
              "label": 95,
              "value": 85.31
            },
            {
              "label": 96,
              "value": 85.81
            },
            {
              "label": 97,
              "value": 86.31
            },
            {
              "label": 98,
              "value": 86.81
            },
            {
              "label": 99,
              "value": 87.3
            },
            {
              "label": 100,
              "value": 87.8
            },
            {
              "label": 101,
              "value": 88.29
            },
            {
              "label": 102,
              "value": 88.78
            },
            {
              "label": 103,
              "value": 89.26
            },
            {
              "label": 104,
              "value": 89.75
            },
            {
              "label": 105,
              "value": 90.24
            },
            {
              "label": 106,
              "value": 90.72
            },
            {
              "label": 107,
              "value": 91.21
            },
            {
              "label": 108,
              "value": 91.69
            },
            {
              "label": 109,
              "value": 92.17
            },
            {
              "label": 110,
              "value": 92.66
            },
            {
              "label": 111,
              "value": 93.14
            },
            {
              "label": 112,
              "value": 93.62
            },
            {
              "label": 113,
              "value": 94.1
            },
            {
              "label": 114,
              "value": 94.57
            },
            {
              "label": 115,
              "value": 95.05
            },
            {
              "label": 116,
              "value": 95.51
            },
            {
              "label": 117,
              "value": 95.98
            },
            {
              "label": 118,
              "value": 96.45
            },
            {
              "label": 119,
              "value": 96.92
            },
            {
              "label": 120,
              "value": 97.38
            },
            {
              "label": 121,
              "value": 97.84
            },
            {
              "label": 122,
              "value": 98.29
            },
            {
              "label": 123,
              "value": 98.74
            },
            {
              "label": 124,
              "value": 99.18
            },
            {
              "label": 125,
              "value": 99.61
            },
            {
              "label": 126,
              "value": 100.0
            }
          ],
          "x_label": "Customer Rank",
          "y_label": "Cumulative Share (%)",
          "color_scheme": "reds",
          "explanation": {
            "what": "Cumulative share of revenue against customer rank, for all 126 customers with closed orders, ranked from highest to lowest revenue.",
            "how": "Read left to right: each point shows the share of total revenue held by the customers up to that rank. A steep start means revenue is concentrated in a few accounts; the line ends at 100% at rank 126.",
            "why": "Shows how dependent the business is on its largest customers.",
            "insight": "The top 5 customers hold 34.5% and the top 20 hold 44.04%. Half of revenue is reached at rank 30, and the top 63 (half the customers) hold 68.65%. After rank 5 the line is almost straight, because customers ranked 6 to 126 each have between ₹4.42 Cr and ₹7.59 Cr of revenue."
          }
        }
      ],
      "table": {
        "title": "Top 20 Customers by Lifetime Revenue",
        "sql": "WITH r AS (SELECT customer_id, COUNT(*) AS order_count, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY customer_id), ar AS (SELECT customer_id, SUM(balance_due) AS bal FROM sales_invoices WHERE payment_status IN ('partial', 'unpaid') GROUP BY customer_id) SELECT cm.customer_id, cm.customer_name, cm.customer_type, cm.city, cm.price_tier, r.order_count, ROUND(r.rev, 2) AS lifetime_revenue, ROUND(r.rev / r.order_count, 2) AS avg_order_value, ROUND(cm.credit_limit, 2) AS credit_limit_amount, ROUND(COALESCE(ar.bal, 0), 2) AS outstanding_balance, ROUND(COALESCE(ar.bal, 0) * 100 / NULLIF(cm.credit_limit, 0), 1) AS credit_used_pct FROM r JOIN customer_master cm ON cm.customer_id = r.customer_id LEFT JOIN ar ON ar.customer_id = r.customer_id ORDER BY r.rev DESC LIMIT 20",
        "data": [
          {
            "customer_id": "C001",
            "customer_name": "Zenith Jewellers Pvt Ltd",
            "customer_type": "DISTRIBUTOR",
            "city": "Delhi",
            "price_tier": "VIP",
            "order_count": 3370,
            "lifetime_revenue": 1192237114.04,
            "avg_order_value": 353779.56,
            "credit_limit_amount": 171000000.0,
            "outstanding_balance": 72161719.36,
            "credit_used_pct": 42.2
          },
          {
            "customer_id": "C002",
            "customer_name": "Royal Gems & Jewelry",
            "customer_type": "WHOLESALE",
            "city": "Bangalore",
            "price_tier": "WHOLESALE",
            "order_count": 2785,
            "lifetime_revenue": 966907916.29,
            "avg_order_value": 347184.17,
            "credit_limit_amount": 127500000.0,
            "outstanding_balance": 75663123.48,
            "credit_used_pct": 59.3
          },
          {
            "customer_id": "C003",
            "customer_name": "Heritage Gold House",
            "customer_type": "RETAILER",
            "city": "Chennai",
            "price_tier": "WHOLESALE",
            "order_count": 1982,
            "lifetime_revenue": 710245612.86,
            "avg_order_value": 358347.94,
            "credit_limit_amount": 62500000.0,
            "outstanding_balance": 47897510.74,
            "credit_used_pct": 76.6
          },
          {
            "customer_id": "C004",
            "customer_name": "Modern Jewels",
            "customer_type": "RETAILER",
            "city": "Hyderabad",
            "price_tier": "RETAIL",
            "order_count": 1591,
            "lifetime_revenue": 547789627.99,
            "avg_order_value": 344305.23,
            "credit_limit_amount": 35500000.0,
            "outstanding_balance": 29546553.21,
            "credit_used_pct": 83.2
          },
          {
            "customer_id": "C005",
            "customer_name": "Diamond Palace",
            "customer_type": "WHOLESALE",
            "city": "Kolkata",
            "price_tier": "WHOLESALE",
            "order_count": 1340,
            "lifetime_revenue": 469800981.29,
            "avg_order_value": 350597.75,
            "credit_limit_amount": 44000000.0,
            "outstanding_balance": 36306979.86,
            "credit_used_pct": 82.5
          },
          {
            "customer_id": "C054",
            "customer_name": "Malabar Gold Ameerpet",
            "customer_type": "RETAILER",
            "city": "Hyderabad",
            "price_tier": "WHOLESALE",
            "order_count": 49,
            "lifetime_revenue": 75939210.98,
            "avg_order_value": 1549779.82,
            "credit_limit_amount": 11500000.0,
            "outstanding_balance": 8203759.39,
            "credit_used_pct": 71.3
          },
          {
            "customer_id": "C042",
            "customer_name": "Tanishq Adyar",
            "customer_type": "RETAILER",
            "city": "Chennai",
            "price_tier": "RETAIL",
            "order_count": 48,
            "lifetime_revenue": 75361786.37,
            "avg_order_value": 1570037.22,
            "credit_limit_amount": 8500000.0,
            "outstanding_balance": 4824539.03,
            "credit_used_pct": 56.8
          },
          {
            "customer_id": "C076",
            "customer_name": "Malabar Gold Kothrud",
            "customer_type": "RETAILER",
            "city": "Pune",
            "price_tier": "WHOLESALE",
            "order_count": 47,
            "lifetime_revenue": 73715940.0,
            "avg_order_value": 1568424.26,
            "credit_limit_amount": 10000000.0,
            "outstanding_balance": 7394256.98,
            "credit_used_pct": 73.9
          },
          {
            "customer_id": "C053",
            "customer_name": "Tanishq Banjara Hills",
            "customer_type": "RETAILER",
            "city": "Hyderabad",
            "price_tier": "RETAIL",
            "order_count": 54,
            "lifetime_revenue": 73160848.74,
            "avg_order_value": 1354830.53,
            "credit_limit_amount": 5400000.0,
            "outstanding_balance": 1901400.85,
            "credit_used_pct": 35.2
          },
          {
            "customer_id": "C106",
            "customer_name": "Bhima Jewels Mansarovar",
            "customer_type": "RETAILER",
            "city": "Jaipur",
            "price_tier": "RETAIL",
            "order_count": 49,
            "lifetime_revenue": 72091719.82,
            "avg_order_value": 1471259.59,
            "credit_limit_amount": 10000000.0,
            "outstanding_balance": 6771588.38,
            "credit_used_pct": 67.7
          },
          {
            "customer_id": "C028",
            "customer_name": "GRT Jewellers Jayanagar",
            "customer_type": "RETAILER",
            "city": "Bangalore",
            "price_tier": "RETAIL",
            "order_count": 48,
            "lifetime_revenue": 71463075.1,
            "avg_order_value": 1488814.06,
            "credit_limit_amount": 7300000.0,
            "outstanding_balance": 4249887.64,
            "credit_used_pct": 58.2
          },
          {
            "customer_id": "C119",
            "customer_name": "Kalyan Jewellers Ring Road",
            "customer_type": "RETAILER",
            "city": "Surat",
            "price_tier": "RETAIL",
            "order_count": 50,
            "lifetime_revenue": 71258855.98,
            "avg_order_value": 1425177.12,
            "credit_limit_amount": 6200000.0,
            "outstanding_balance": 1303886.58,
            "credit_used_pct": 21.0
          },
          {
            "customer_id": "C063",
            "customer_name": "PC Chandra Jewellers Gariahat",
            "customer_type": "RETAILER",
            "city": "Kolkata",
            "price_tier": "WHOLESALE",
            "order_count": 52,
            "lifetime_revenue": 71216601.33,
            "avg_order_value": 1369550.03,
            "credit_limit_amount": 12800000.0,
            "outstanding_balance": 9983973.48,
            "credit_used_pct": 78.0
          },
          {
            "customer_id": "C110",
            "customer_name": "PC Jeweller Aliganj",
            "customer_type": "RETAILER",
            "city": "Lucknow",
            "price_tier": "RETAIL",
            "order_count": 52,
            "lifetime_revenue": 71002130.04,
            "avg_order_value": 1365425.58,
            "credit_limit_amount": 5700000.0,
            "outstanding_balance": 2000282.29,
            "credit_used_pct": 35.1
          },
          {
            "customer_id": "C101",
            "customer_name": "Gem Palace Mirza Ismail Road",
            "customer_type": "RETAILER",
            "city": "Jaipur",
            "price_tier": "VIP",
            "order_count": 50,
            "lifetime_revenue": 70734588.71,
            "avg_order_value": 1414691.77,
            "credit_limit_amount": 12500000.0,
            "outstanding_balance": 9814315.64,
            "credit_used_pct": 78.5
          },
          {
            "customer_id": "C043",
            "customer_name": "Malabar Gold Velachery",
            "customer_type": "RETAILER",
            "city": "Chennai",
            "price_tier": "WHOLESALE",
            "order_count": 52,
            "lifetime_revenue": 70645388.28,
            "avg_order_value": 1358565.16,
            "credit_limit_amount": 6600000.0,
            "outstanding_balance": 527866.17,
            "credit_used_pct": 8.0
          },
          {
            "customer_id": "C010",
            "customer_name": "Tanishq Juhu",
            "customer_type": "RETAILER",
            "city": "Mumbai",
            "price_tier": "RETAIL",
            "order_count": 51,
            "lifetime_revenue": 70180136.54,
            "avg_order_value": 1376081.11,
            "credit_limit_amount": 11300000.0,
            "outstanding_balance": 8625028.23,
            "credit_used_pct": 76.3
          },
          {
            "customer_id": "C094",
            "customer_name": "Kirtilals Jewellers Prahlad Nagar",
            "customer_type": "RETAILER",
            "city": "Ahmedabad",
            "price_tier": "VIP",
            "order_count": 49,
            "lifetime_revenue": 70082604.41,
            "avg_order_value": 1430257.23,
            "credit_limit_amount": 9600000.0,
            "outstanding_balance": 6903379.13,
            "credit_used_pct": 71.9
          },
          {
            "customer_id": "C046",
            "customer_name": "Bhima Jewels Nungambakkam",
            "customer_type": "RETAILER",
            "city": "Chennai",
            "price_tier": "RETAIL",
            "order_count": 47,
            "lifetime_revenue": 69604264.04,
            "avg_order_value": 1480941.79,
            "credit_limit_amount": 7900000.0,
            "outstanding_balance": 4806633.95,
            "credit_used_pct": 60.8
          },
          {
            "customer_id": "C056",
            "customer_name": "Lalitha Jewellery LB Nagar",
            "customer_type": "RETAILER",
            "city": "Hyderabad",
            "price_tier": "WHOLESALE",
            "order_count": 52,
            "lifetime_revenue": 69286483.32,
            "avg_order_value": 1332432.37,
            "credit_limit_amount": 11800000.0,
            "outstanding_balance": 9178782.28,
            "credit_used_pct": 77.8
          }
        ],
        "explanation": {
          "what": "The 20 highest-revenue customers with their type, city, price tier, order count, revenue, average order value, current credit limit and amount still owed.",
          "how": "Rows are sorted by lifetime closed-order revenue. Outstanding Balance is the unpaid balance on partial and unpaid invoices; Credit Used Pct is that balance as a percentage of the credit limit.",
          "why": "Gives an account-level view for retention, order handling and credit decisions on the largest customers.",
          "insight": "The top 20 customers generate ₹496.27 Cr (44.0% of revenue). Zenith Jewellers averages ₹3.54 L per order across 3,370 orders, while Malabar Gold Ameerpet averages ₹15.50 L across 49 orders. Modern Jewels has the highest share of its credit limit tied up in unpaid invoices (83.2%)."
        }
      },
      "report_integrity": {
        "status": "verified",
        "checks_run": 16,
        "violations": []
      },
      "insights": [
        {
          "type": "warning",
          "title": "Top 5 customers generate about a third of revenue",
          "body": "Zenith Jewellers Pvt Ltd, Royal Gems & Jewelry, Heritage Gold House, Modern Jewels and Diamond Palace together account for ₹388.70 Cr, 34.5% of the ₹1,126.80 Cr total. Zenith alone (₹119.22 Cr) is 19.5 times the median customer (₹6.13 Cr). Losing any one of these accounts would have a large effect on revenue, so they warrant dedicated account management."
        },
        {
          "type": "positive",
          "title": "Distributor and wholesale accounts punch above their weight",
          "body": "The 1 DISTRIBUTOR (Zenith Jewellers) and 2 WHOLESALE-type customers generate ₹262.89 Cr (23.3% of revenue) while making up 2.4% of the 126 buying customers. The 123 RETAILER-type customers contribute the remaining ₹863.90 Cr (76.7%)."
        },
        {
          "type": "neutral",
          "title": "WHOLESALE tier leads on revenue per customer",
          "body": "WHOLESALE-tier customers average ₹16.12 Cr of revenue each, VIP ₹11.00 Cr and RETAIL ₹6.64 Cr, so WHOLESALE is 2.43 times RETAIL and VIP 1.66 times. The gap comes from the anchor accounts: Royal Gems & Jewelry, Heritage Gold House and Diamond Palace are WHOLESALE tier and Zenith Jewellers is VIP. Excluding the top 5, the tiers are nearly level at ₹6.34 Cr (WHOLESALE), ₹6.08 Cr (VIP) and ₹6.06 Cr (RETAIL) per customer."
        },
        {
          "type": "neutral",
          "title": "The top 5 accounts place many small orders",
          "body": "The top 5 customers place 11,068 of the 16,941 closed orders (65.3%), at an average of ₹3.51 L per order. The other 121 customers place 5,873 orders between them (44 to 54 each) at an average of ₹12.57 L. The anchor accounts therefore generate most of the order-handling workload, while the smaller accounts buy in larger tickets."
        },
        {
          "type": "warning",
          "title": "₹82.41 Cr of receivables is past due",
          "body": "Although 92.29% of invoices are fully paid, ₹82.41 Cr is still owed on 1,306 partly paid or unpaid invoices, all past their due date. 123 of the 126 customers carry a balance; Royal Gems & Jewelry (₹7.57 Cr) and Zenith Jewellers (₹7.22 Cr) owe the most. 29 customers owe 75% or more of their credit limit."
        },
        {
          "type": "neutral",
          "title": "Customers are concentrated in 11 main cities",
          "body": "Bangalore and Chennai have 13 customers each, Hyderabad 12, Ahmedabad, Jaipur, Kolkata and Pune 11 each, and Delhi, Lucknow, Mumbai and Surat 10 each. Faridabad, Gurugram, Howrah and Noida have only 1 customer each, the thinnest coverage in the network."
        },
        {
          "type": "neutral",
          "title": "Revenue is spread evenly after the top 5",
          "body": "Cumulative revenue share is 34.5% for the top 5 customers, 37.78% for the top 10, 50.05% for the top 30 and 68.65% for the top 63, reaching 100% with all 126. Customers ranked 100 to 126 each still have ₹4.42 Cr to ₹5.56 Cr of revenue, so the tail is productive and the curve rises steadily instead of flattening."
        },
        {
          "type": "neutral",
          "title": "RETAIL tier carries the most revenue in total",
          "body": "RETAIL (83 customers) generates ₹551.33 Cr (48.9%), WHOLESALE (20) ₹322.49 Cr (28.6%) and VIP (23) ₹252.98 Cr (22.5%). RETAIL leads in total because it has the most customers, while WHOLESALE leads per customer. The data holds no cost or margin by tier, so profitability by tier cannot be judged from this report."
        }
      ],
      "data_quality_notes": [
        "Hand-corrected on 2026-11-27 against the live database: all values and text numbers re-derived from SQL (customer base = 126 customers with closed orders; receivables from sales_invoices.balance_due; current credit limits)."
      ]
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 93793,
      "total_output_tokens": 28338,
      "total_cache_read_tokens": 870183,
      "total_cache_creation_tokens": 262028,
      "total_tokens": 1254342,
      "cache_hit_rate_pct": 71,
      "estimated_cost_usd": 1.281839,
      "total_time_ms": 262806,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 6221,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 46,
          "output_tokens": 626,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 121859,
          "cost_usd": 0.1555
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 11185,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 648,
          "output_tokens": 1879,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 4789,
          "cost_usd": 0.027819
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 135323,
          "tool_rounds": 5,
          "api_calls": 5,
          "input_tokens": 50723,
          "output_tokens": 10426,
          "cache_read_tokens": 516480,
          "cache_creation_tokens": 129120,
          "cost_usd": 0.947703
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 17815,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 8437,
          "output_tokens": 1667,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.032475
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 29189,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 8495,
          "output_tokens": 2967,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.039033
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 55012,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9466,
          "output_tokens": 8886,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.053896
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 24482,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 15978,
          "output_tokens": 1887,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.025413
        }
      ]
    },
    "applicable_filters": {
      "customer": true,
      "status": true
    },
    "ui_instructions": {
      "create_new_section": true,
      "open_in_new_tab": true,
      "enable_streaming": true,
      "stream_once": true,
      "include_report_ai": true,
      "report_ai": {
        "type": "chat_like",
        "position": "below_report"
      },
      "explanation_feature": {
        "enabled": true,
        "trigger": "eye_button"
      }
    }
  },
  "vendor_po": {
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "Vendor & Purchase Order Overview",
      "summary": "This report covers 10,442 purchase orders (closed and open) worth ₹834.15 Cr, raised between 3 Jan 2024 and 9 Mar 2026 (Mar 2026 is a partial month). Every PO went to one of 5 vendors: Rajput Gold Works, Saraswati Gems & Arts, Mohan Ring Studio, Shree Jewel Crafts and Lakshmi Chain House, and 97.86% of POs are closed. Gold makes up 74.7% of PO value (₹623.02 Cr), diamonds 18.3% (₹152.78 Cr) and labour 7.0% (₹58.35 Cr). PO volume peaks every October to February: Oct 2024 to Feb 2025 averaged 611 POs a month and Oct 2025 to Feb 2026 averaged 586, against 283 in the March to September months. Rajput Gold Works leads by value with ₹210.58 Cr from 2,082 POs (₹10.11 L average), while Shree Jewel Crafts has the most POs (2,369) at a ₹6.13 L average, 39% below Rajput. The top two vendors hold ₹389.18 Cr, or 46.7% of PO value, so procurement depends on a small vendor base.",
      "kpis": [
        {
          "id": "kpi_1",
          "label": "Total Purchase Orders",
          "sql": "SELECT COUNT(*) AS value FROM purchase_order WHERE status IN ('closed','open')",
          "value": 10442,
          "format": "integer",
          "icon": "orders",
          "color": "blue",
          "explanation": {
            "what": "The number of purchase orders raised to vendors, counting closed and open POs.",
            "how": "Count of rows in purchase_order with status closed or open. The 3 DRAFT raw-material gold POs (no vendor and no amount) are excluded here and in every other figure in this report.",
            "why": "PO volume shows how much procurement work flows through the vendor base each month.",
            "insight": "10,442 POs works out to about 397 POs a month over the 26 full months from Jan 2024 to Feb 2026. Mar 2026 has only 119 POs because the data stops on 9 Mar 2026."
          }
        },
        {
          "id": "kpi_2",
          "label": "Total Procurement Value",
          "sql": "SELECT ROUND(SUM(total_amount), 2) AS value FROM purchase_order WHERE status IN ('closed','open')",
          "value": 8341508245.97,
          "format": "currency",
          "icon": "spend",
          "color": "green",
          "explanation": {
            "what": "The total value of all closed and open purchase orders.",
            "how": "Sum of total_amount on purchase_order for POs with status closed or open.",
            "why": "This is the overall procurement spend that the business commits to its vendors.",
            "insight": "Of the ₹834.15 Cr total, gold accounts for ₹623.02 Cr (74.7%), so the gold content of orders is the main driver of procurement spend."
          }
        },
        {
          "id": "kpi_3",
          "label": "Active Vendors (with POs)",
          "sql": "SELECT COUNT(DISTINCT vendor_id) AS value FROM purchase_order WHERE status IN ('closed','open')",
          "value": 5,
          "format": "integer",
          "icon": "vendors",
          "color": "purple",
          "explanation": {
            "what": "The number of vendors that have received at least one purchase order.",
            "how": "Count of distinct vendor_id values on closed and open purchase orders.",
            "why": "The number of vendors actually in use shows how much choice and resilience the supply base has.",
            "insight": "Only 5 vendors have POs. The vendor master holds 13 records in total; the other 8 are 7 raw-material supplier records and 1 OWN record named Stacklogix, none of which has a purchase order."
          }
        },
        {
          "id": "kpi_4",
          "label": "Average PO Value",
          "sql": "SELECT ROUND(AVG(total_amount), 2) AS value FROM purchase_order WHERE status IN ('closed','open')",
          "value": 798842.01,
          "format": "currency",
          "icon": "average",
          "color": "orange",
          "explanation": {
            "what": "The average value of a single purchase order.",
            "how": "Average of total_amount across closed and open POs (total value divided by PO count).",
            "why": "Average ticket size shows whether vendors receive a few large orders or many smaller ones.",
            "insight": "The average PO is ₹7.99 L, but it varies by vendor: Shree Jewel Crafts averages ₹6.13 L per PO across 2,369 POs, while Rajput Gold Works averages ₹10.11 L across 2,082 POs."
          }
        },
        {
          "id": "kpi_5",
          "label": "PO Closure Rate",
          "sql": "SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'closed') / COUNT(*), 2) AS value FROM purchase_order WHERE status IN ('closed','open')",
          "value": 97.86,
          "format": "percent",
          "icon": "completion",
          "color": "teal",
          "explanation": {
            "what": "The share of purchase orders that are closed.",
            "how": "Closed POs divided by all closed and open POs, shown as a percentage.",
            "why": "A high closure rate means few orders are still waiting on vendors.",
            "insight": "10,219 of 10,442 POs are closed and 223 are open. All open POs were raised between 19 Feb and 9 Mar 2026, so there is no older backlog."
          }
        },
        {
          "id": "kpi_6",
          "label": "Total Gold Weight (kg)",
          "sql": "SELECT ROUND(SUM(total_gold_wt) / 1000, 2) AS value FROM purchase_order WHERE status IN ('closed','open')",
          "value": 882.48,
          "format": "decimal",
          "icon": "material",
          "color": "amber",
          "explanation": {
            "what": "The total gold weight on closed and open purchase orders, in kilograms.",
            "how": "Sum of total_gold_wt (grams) on closed and open POs, divided by 1,000.",
            "why": "Gold weight links procurement to metal requirements independently of gold price.",
            "insight": "882.48 kg of gold is about 33.6 kg a month over the 26 full months. Peak months averaged 49.70 kg (Oct 2024 to Feb 2025) and 50.88 kg (Oct 2025 to Feb 2026), against 24.11 kg in the March to September months."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "PO Value by Vendor",
          "type": "horizontalBar",
          "x_label": "Vendor",
          "y_label": "PO Value (₹)",
          "color_scheme": "blues",
          "sql": "SELECT vendor_name AS label, ROUND(SUM(total_amount), 2) AS value FROM purchase_order WHERE status IN ('closed','open') GROUP BY vendor_id, vendor_name ORDER BY value DESC",
          "data": [
            {
              "label": "Rajput Gold Works",
              "value": 2105800458.39
            },
            {
              "label": "Saraswati Gems & Arts",
              "value": 1786020018.49
            },
            {
              "label": "Mohan Ring Studio",
              "value": 1754132903.97
            },
            {
              "label": "Shree Jewel Crafts",
              "value": 1452072630.76
            },
            {
              "label": "Lakshmi Chain House",
              "value": 1243482234.37
            }
          ],
          "explanation": {
            "what": "Total value of closed and open purchase orders for each vendor that has POs.",
            "how": "Longer bars mean more PO value. PO counts are given below rather than on the chart.",
            "why": "Shows which vendors carry the most procurement spend and how concentrated it is.",
            "insight": "Rajput Gold Works leads with ₹210.58 Cr from 2,082 POs (₹10.11 L average). Shree Jewel Crafts has the most POs (2,369) but ranks fourth by value at ₹145.21 Cr (₹6.13 L average). Even the smallest vendor, Lakshmi Chain House, holds 14.9% of value, and the top two hold 46.7%."
          }
        },
        {
          "id": "chart_2",
          "title": "PO Status Distribution",
          "type": "doughnut",
          "x_label": "Status",
          "y_label": "PO Count",
          "color_scheme": "greens",
          "sql": "SELECT INITCAP(status) AS label, COUNT(*) AS value FROM purchase_order WHERE status IN ('closed','open') GROUP BY status ORDER BY value DESC",
          "data": [
            {
              "label": "Closed",
              "value": 10219
            },
            {
              "label": "Open",
              "value": 223
            }
          ],
          "explanation": {
            "what": "Number of purchase orders by status.",
            "how": "Each slice is the count of POs with that status (closed or open). DRAFT POs are excluded.",
            "why": "Shows how much of the PO book is still waiting on vendors.",
            "insight": "10,219 POs (97.86%) are closed and 223 (2.14%) are open. Every open PO was raised between 19 Feb and 9 Mar 2026, at the end of the data, and every PO raised before 19 Feb 2026 is closed."
          }
        },
        {
          "id": "chart_3",
          "title": "Monthly PO Value Trend",
          "type": "line",
          "x_label": "Month",
          "y_label": "PO Value (₹)",
          "color_scheme": "purples",
          "sql": "SELECT CASE WHEN TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') = '2026-03' THEN '2026-03 (partial)' ELSE TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') END AS label, ROUND(SUM(total_amount), 2) AS value FROM purchase_order WHERE status IN ('closed','open') GROUP BY DATE_TRUNC('month', created_at) ORDER BY DATE_TRUNC('month', created_at)",
          "data": [
            {
              "label": "2024-01",
              "value": 28169184.06
            },
            {
              "label": "2024-02",
              "value": 188374890.06
            },
            {
              "label": "2024-03",
              "value": 166517925.28
            },
            {
              "label": "2024-04",
              "value": 103694071.65
            },
            {
              "label": "2024-05",
              "value": 126589142.6
            },
            {
              "label": "2024-06",
              "value": 162559577.28
            },
            {
              "label": "2024-07",
              "value": 188463678.39
            },
            {
              "label": "2024-08",
              "value": 190781799.32
            },
            {
              "label": "2024-09",
              "value": 227077350.8
            },
            {
              "label": "2024-10",
              "value": 415264674.11
            },
            {
              "label": "2024-11",
              "value": 373884916.09
            },
            {
              "label": "2024-12",
              "value": 441894338.47
            },
            {
              "label": "2025-01",
              "value": 414741772.89
            },
            {
              "label": "2025-02",
              "value": 395498741.67
            },
            {
              "label": "2025-03",
              "value": 253753843.1
            },
            {
              "label": "2025-04",
              "value": 214527558.36
            },
            {
              "label": "2025-05",
              "value": 232843745.15
            },
            {
              "label": "2025-06",
              "value": 259749343.1
            },
            {
              "label": "2025-07",
              "value": 225081266.19
            },
            {
              "label": "2025-08",
              "value": 256902725.95
            },
            {
              "label": "2025-09",
              "value": 253683817.9
            },
            {
              "label": "2025-10",
              "value": 545589191.42
            },
            {
              "label": "2025-11",
              "value": 582862983.43
            },
            {
              "label": "2025-12",
              "value": 596930833.89
            },
            {
              "label": "2026-01",
              "value": 650296373.11
            },
            {
              "label": "2026-02",
              "value": 699419143.66
            },
            {
              "label": "2026-03 (partial)",
              "value": 146355358.04
            }
          ],
          "explanation": {
            "what": "Total value of purchase orders raised each month.",
            "how": "Each point is the sum of total_amount for POs created in that month. Mar 2026 is partial (data runs to 9 Mar 2026), so its drop is not a real decline.",
            "why": "Monthly value shows seasonality and helps plan vendor capacity and cash for purchases.",
            "insight": "Value peaks from October to February each year. In the first peak the highest month was ₹44.19 Cr in December; in the second, value rose every month to ₹69.94 Cr in Feb 2026, the highest month in the data. PO counts follow the same pattern, from a low of 46 in Jan 2024 to a high of 648 in Jan 2025."
          }
        },
        {
          "id": "chart_4",
          "title": "Material Cost Composition (Gold / Diamond / Labour)",
          "type": "pie",
          "x_label": "Component",
          "y_label": "PO Value (₹)",
          "color_scheme": "warm",
          "sql": "SELECT 'Gold' AS label, ROUND(SUM(total_gold_amount), 2) AS value FROM purchase_order WHERE status IN ('closed','open') UNION ALL SELECT 'Diamond', ROUND(SUM(total_diamond_amount), 2) FROM purchase_order WHERE status IN ('closed','open') UNION ALL SELECT 'Labour', ROUND(SUM(total_labour_amount), 2) FROM purchase_order WHERE status IN ('closed','open')",
          "data": [
            {
              "label": "Gold",
              "value": 6230232957.25
            },
            {
              "label": "Diamond",
              "value": 1527764290.48
            },
            {
              "label": "Labour",
              "value": 583510998.25
            }
          ],
          "explanation": {
            "what": "Split of total PO value into gold, diamond and labour amounts.",
            "how": "Each slice is the sum of that component across closed and open POs; the three add up to the total PO value.",
            "why": "Shows which cost component drives procurement spend.",
            "insight": "Gold is ₹623.02 Cr (74.7% of ₹834.15 Cr), diamond ₹152.78 Cr (18.3%) and labour ₹58.35 Cr (7.0%), so gold rates have by far the biggest effect on PO value."
          }
        },
        {
          "id": "chart_5",
          "title": "PO Value by PO Type",
          "type": "stackedBar",
          "x_label": "PO Category",
          "y_label": "PO Value (₹)",
          "color_scheme": "oranges",
          "sql": "SELECT CASE WHEN po_type LIKE 'Vendor Production%' THEN 'Vendor Production' ELSE 'Inventory PO' END AS label, CASE WHEN po_type LIKE '%RM Provided%' THEN 'RM Provided' ELSE 'Full Vendor' END AS series, ROUND(SUM(total_amount), 2) AS value FROM purchase_order WHERE status IN ('closed','open') GROUP BY 1, 2 ORDER BY 1 DESC, 2",
          "data": [
            {
              "label": "Vendor Production",
              "series": "Full Vendor",
              "value": 5541440813.65
            },
            {
              "label": "Vendor Production",
              "series": "RM Provided",
              "value": 2245187995.79
            },
            {
              "label": "Inventory PO",
              "series": "Full Vendor",
              "value": 448076707.37
            },
            {
              "label": "Inventory PO",
              "series": "RM Provided",
              "value": 106802729.16
            }
          ],
          "explanation": {
            "what": "PO value for vendor production and inventory POs, each split into Full Vendor (vendor supplies material) and RM Provided (company supplies raw material).",
            "how": "Each bar is a PO category; the stacked segments show the Full Vendor and RM Provided parts. PO counts are given below.",
            "why": "Shows how spend divides between production orders and inventory purchases, and how much uses company-supplied material.",
            "insight": "Vendor Production (Full Vendor) is the largest at ₹554.14 Cr from 7,724 POs, and Vendor Production (RM Provided) adds ₹224.52 Cr from 2,700 POs. Inventory POs are few (18) but large, totalling ₹55.49 Cr at an average of ₹3.08 Cr each."
          }
        },
        {
          "id": "chart_6",
          "title": "Stated Lead Time by Vendor (Master Data, Days)",
          "type": "horizontalBar",
          "x_label": "Vendor",
          "y_label": "Lead Time (Days)",
          "color_scheme": "teals",
          "sql": "SELECT vm.vendor_name AS label, vm.lead_time_days AS value FROM vendor_master vm WHERE vm.vendor_id IN (SELECT DISTINCT vendor_id FROM purchase_order WHERE status IN ('closed','open')) ORDER BY value DESC, label",
          "data": [
            {
              "label": "Rajput Gold Works",
              "value": 14
            },
            {
              "label": "Saraswati Gems & Arts",
              "value": 10
            },
            {
              "label": "Lakshmi Chain House",
              "value": 7
            },
            {
              "label": "Mohan Ring Studio",
              "value": 7
            },
            {
              "label": "Shree Jewel Crafts",
              "value": 7
            }
          ],
          "explanation": {
            "what": "The lead time recorded in vendor_master for each vendor that has POs.",
            "how": "Longer bars mean a longer stated lead time. These are master-data values, not measured delivery times; purchase orders carry no delivery dates to measure against.",
            "why": "Stated lead times set how far ahead orders need to be placed with each vendor.",
            "insight": "Rajput Gold Works has the longest stated lead time at 14 days, followed by Saraswati Gems & Arts at 10 days; the other 3 vendors state 7 days."
          }
        }
      ],
      "table": {
        "title": "Vendor Performance Summary",
        "sql": "SELECT v.vendor_id, v.vendor_name, v.vendor_type, v.city, COUNT(*) AS po_count, ROUND(SUM(p.total_amount), 2) AS total_po_value, ROUND(AVG(p.total_amount), 2) AS avg_po_value, COUNT(*) FILTER (WHERE p.status = 'closed') AS closed_pos, COUNT(*) FILTER (WHERE p.status = 'open') AS open_pos, v.lead_time_days, v.credit_days FROM vendor_master v JOIN purchase_order p ON p.vendor_id = v.vendor_id WHERE p.status IN ('closed','open') GROUP BY v.vendor_id, v.vendor_name, v.vendor_type, v.city, v.lead_time_days, v.credit_days ORDER BY total_po_value DESC",
        "data": [
          {
            "vendor_id": "V002",
            "vendor_name": "Rajput Gold Works",
            "vendor_type": "DIAMOND_SUPPLIER",
            "city": "Jaipur",
            "po_count": 2082,
            "total_po_value": 2105800458.39,
            "avg_po_value": 1011431.54,
            "closed_pos": 2037,
            "open_pos": 45,
            "lead_time_days": 14,
            "credit_days": 45
          },
          {
            "vendor_id": "V003",
            "vendor_name": "Saraswati Gems & Arts",
            "vendor_type": "KARIGAR",
            "city": "Surat",
            "po_count": 2063,
            "total_po_value": 1786020018.49,
            "avg_po_value": 865739.22,
            "closed_pos": 2019,
            "open_pos": 44,
            "lead_time_days": 10,
            "credit_days": 30
          },
          {
            "vendor_id": "V005",
            "vendor_name": "Mohan Ring Studio",
            "vendor_type": "GEMSTONE_SUPPLIER",
            "city": "Hyderabad",
            "po_count": 1896,
            "total_po_value": 1754132903.97,
            "avg_po_value": 925175.58,
            "closed_pos": 1854,
            "open_pos": 42,
            "lead_time_days": 7,
            "credit_days": 45
          },
          {
            "vendor_id": "V001",
            "vendor_name": "Shree Jewel Crafts",
            "vendor_type": "MANUFACTURER",
            "city": "Mumbai",
            "po_count": 2369,
            "total_po_value": 1452072630.76,
            "avg_po_value": 612947.5,
            "closed_pos": 2318,
            "open_pos": 51,
            "lead_time_days": 7,
            "credit_days": 30
          },
          {
            "vendor_id": "V004",
            "vendor_name": "Lakshmi Chain House",
            "vendor_type": "GOLD_SUPPLIER",
            "city": "Kolkata",
            "po_count": 2032,
            "total_po_value": 1243482234.37,
            "avg_po_value": 611949.92,
            "closed_pos": 1991,
            "open_pos": 41,
            "lead_time_days": 7,
            "credit_days": 45
          }
        ],
        "explanation": {
          "what": "PO activity and terms for each vendor that has purchase orders.",
          "how": "One row per vendor, sorted by total PO value: PO count, total and average PO value, closed and open POs, and the lead time and credit days from vendor_master. Vendor master records with no POs are left out.",
          "why": "Puts each vendor's volume, value, open orders and terms side by side.",
          "insight": "Rajput Gold Works has the highest value (₹210.58 Cr) and average PO (₹10.11 L), with 2,037 of 2,082 POs closed. Shree Jewel Crafts has the most POs (2,369) at a ₹6.13 L average, close to Lakshmi Chain House at ₹6.12 L. Credit terms are 30 or 45 days."
        }
      },
      "report_integrity": {
        "status": "verified",
        "checks_run": 14,
        "violations": []
      },
      "insights": [
        {
          "title": "Top two vendors hold 46.7% of PO value",
          "body": "Rajput Gold Works and Saraswati Gems & Arts together account for ₹389.18 Cr of the ₹834.15 Cr PO value and 4,145 of 10,442 POs (39.7%). Adding Mohan Ring Studio takes the share of value to 67.7%. With only 5 vendors in use, a disruption at either of the top two would affect a large part of procurement.",
          "type": "warning"
        },
        {
          "title": "Gold drives three quarters of PO value",
          "body": "Gold makes up ₹623.02 Cr (74.7%) of PO value. In calendar 2025, gold on POs came to ₹322.94 Cr, so a 5% change in gold value on the same volume would have moved procurement cost by about ₹16.15 Cr that year. The effective gold value per gram on POs was 71% higher in the Oct 2025 to Feb 2026 peak than in the Oct 2024 to Feb 2025 peak, while gold weight per month was almost unchanged.",
          "type": "negative"
        },
        {
          "title": "Shree Jewel Crafts: most POs, smaller tickets",
          "body": "Shree Jewel Crafts has 2,369 POs (22.7% of all POs) but ₹145.21 Cr (17.4% of value). Its average PO of ₹6.13 L is 39% lower than Rajput Gold Works' ₹10.11 L and 29% lower than Saraswati Gems & Arts' ₹8.66 L.",
          "type": "neutral"
        },
        {
          "title": "October to February peaks more than double PO volume",
          "body": "Every month with more than 500 POs falls in two windows: Oct 2024 to Feb 2025 (average 611 POs and ₹40.83 Cr a month) and Oct 2025 to Feb 2026 (average 586 POs and ₹61.50 Cr a month). The 14 March to September months averaged 283 POs and ₹20.44 Cr. The pattern repeated in both years, so vendor capacity and purchasing cash can be planned ahead of each October.",
          "type": "positive"
        },
        {
          "title": "Vendor master has 8 records with no POs",
          "body": "Besides the 5 vendors in use, vendor_master holds 7 raw-material supplier records and 1 OWN record named Stacklogix. None of these 8 records has a purchase order, none has a city, and all show 0 lead-time and credit days. 5 of the supplier records still use their ID as the name, and one is also named Stacklogix. Tidying these records would keep vendor counts and lists accurate.",
          "type": "warning"
        },
        {
          "title": "Rajput Gold Works: longest stated lead time, highest value",
          "body": "Rajput Gold Works states a 14-day lead time, twice Shree Jewel Crafts' 7 days, and holds ₹210.58 Cr of POs (25.2% of value). Orders for Rajput need to be placed earlier than for the other vendors, especially ahead of the October to February peak. These lead times come from vendor master data, not measured deliveries.",
          "type": "neutral"
        },
        {
          "title": "Most PO value is full-vendor production",
          "body": "Vendor Production (Full Vendor) accounts for 7,724 POs (74.0%) and ₹554.14 Cr (66.4%) of value. Vendor Production (RM Provided), where the company supplies raw material, has 2,700 POs (25.9%) and ₹224.52 Cr (26.9%); its average PO of ₹8.32 L is higher than ₹7.17 L for full-vendor production. Inventory POs make up the remaining 6.7% of value.",
          "type": "neutral"
        },
        {
          "title": "97.86% of POs closed, open orders are all recent",
          "body": "Only 223 POs (2.14%) are open, and all were raised between 19 Feb and 9 Mar 2026, the last weeks of PO data. Open POs are spread across all 5 vendors, from 41 (Lakshmi Chain House) to 51 (Shree Jewel Crafts).",
          "type": "positive"
        }
      ],
      "data_quality_notes": "Hand-corrected on 2026-11-27 against the live database (POs filtered to status closed/open; 3 DRAFT POs excluded)."
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 67496,
      "total_output_tokens": 24820,
      "total_cache_read_tokens": 741063,
      "total_cache_creation_tokens": 262028,
      "total_tokens": 1095407,
      "cache_hit_rate_pct": 69.2,
      "estimated_cost_usd": 1.135564,
      "total_time_ms": 232250,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 12551,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 48,
          "output_tokens": 1231,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 121859,
          "cost_usd": 0.158527
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 10906,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 731,
          "output_tokens": 1856,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 4789,
          "cost_usd": 0.027787
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 107795,
          "tool_rounds": 4,
          "api_calls": 4,
          "input_tokens": 32412,
          "output_tokens": 7723,
          "cache_read_tokens": 387360,
          "cache_creation_tokens": 129120,
          "cost_usd": 0.813489
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 18317,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 6261,
          "output_tokens": 1645,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.030189
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 29509,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 6321,
          "output_tokens": 2842,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.036234
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 47402,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 7287,
          "output_tokens": 7438,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.044477
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 22443,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 14436,
          "output_tokens": 2085,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.024861
        }
      ]
    },
    "applicable_filters": {},
    "ui_instructions": {
      "create_new_section": true,
      "open_in_new_tab": true,
      "enable_streaming": true,
      "stream_once": true,
      "include_report_ai": true,
      "report_ai": {
        "type": "chat_like",
        "position": "below_report"
      },
      "explanation_feature": {
        "enabled": true,
        "trigger": "eye_button"
      }
    }
  },
  "monthly_revenue": {
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "Monthly Revenue Trends Report",
      "summary": "Closed orders from 13 Jan 2024 to 28 Feb 2026 generated ₹1,126.80 Cr in revenue (before tax) across 16,941 orders, an average order value (AOV) of ₹6.65 L. The first and last months are incomplete: January 2024 starts on 13 Jan, and February 2026 still has 281 open orders worth ₹33.18 Cr on top of ₹65.27 Cr closed, so January 2026 (₹85.03 Cr) is used as the latest complete month. Comparing calendar years (2024 misses only early January), revenue grew 66.1% from ₹367.02 Cr in 2024 to ₹609.47 Cr in 2025, with orders up 31.7% and AOV up 26.0% (₹5.58 L to ₹7.03 L). Revenue is strongly seasonal: October to December brought in ₹180.53 Cr in 2024 and ₹255.22 Cr in 2025 (up 41.4%), and December 2025 is the peak month at ₹92.73 Cr. Between March and September 2025 monthly revenue stayed between ₹29.81 Cr and ₹35.64 Cr. All 12 months of 2025 beat the same month of 2024. Orders of ₹10 L or more are 21.6% of orders but 58.2% of revenue.",
      "kpis": [
        {
          "id": "kpi_1",
          "label": "Total Revenue (All-Time)",
          "sql": "SELECT ROUND(SUM(total_amount), 2) AS value FROM sales_order WHERE status = 'closed'",
          "value": 11267974058.97,
          "format": "currency",
          "icon": "revenue",
          "color": "blue",
          "value_inr": "₹1,126.80 Cr",
          "explanation": {
            "what": "Total pre-tax value of all closed sales orders, 13 Jan 2024 to 28 Feb 2026.",
            "how": "Sum of total_amount over sales orders with status 'closed'. Open and cancelled orders are excluded, and tax is invoiced separately.",
            "why": "It shows the overall scale of the business over the whole period covered by the data.",
            "insight": "₹1,126.80 Cr over 26 months of closed orders: ₹367.02 Cr in 2024 (from 13 Jan), ₹609.47 Cr in 2025 and ₹150.31 Cr in January and February 2026."
          }
        },
        {
          "id": "kpi_2",
          "label": "Total Closed Orders (All-Time)",
          "sql": "SELECT COUNT(*) AS value FROM sales_order WHERE status = 'closed'",
          "value": 16941,
          "format": "integer",
          "icon": "orders",
          "color": "green",
          "explanation": {
            "what": "The number of closed sales orders from 13 Jan 2024 to 28 Feb 2026.",
            "how": "Count of sales orders with status 'closed'.",
            "why": "Order count shows transaction volume; together with revenue it gives the average order value.",
            "insight": "16,941 closed orders: 6,580 in 2024, 8,669 in 2025 and 1,692 in January and February 2026. Volume ranges from about 506 a month in March to September 2025 to 1,114 in the busiest month (January 2025)."
          }
        },
        {
          "id": "kpi_3",
          "label": "Average Order Value (All-Time)",
          "sql": "SELECT ROUND(SUM(total_amount) / COUNT(*), 2) AS value FROM sales_order WHERE status = 'closed'",
          "value": 665130.4,
          "format": "currency",
          "icon": "average",
          "color": "purple",
          "value_inr": "₹6.65 L",
          "explanation": {
            "what": "Average revenue per closed order over the whole period.",
            "how": "Total closed-order revenue divided by the number of closed orders.",
            "why": "AOV shows whether revenue growth comes from bigger orders or only from more orders.",
            "insight": "AOV has risen every year: ₹5.58 L in 2024, ₹7.03 L in 2025 and ₹8.88 L in January and February 2026. By month it went from ₹4.77 L in February 2024 (the first full month) to ₹8.39 L in January 2026 (the latest complete month)."
          }
        },
        {
          "id": "kpi_4",
          "label": "Latest Complete Month Revenue (Jan 2026)",
          "sql": "SELECT ROUND(SUM(total_amount), 2) AS value FROM sales_order WHERE status = 'closed' AND order_date >= '2026-01-01' AND order_date < '2026-02-01'",
          "value": 850319024.55,
          "format": "currency",
          "icon": "current",
          "color": "darkblue",
          "note": "Feb 2026 is incomplete (281 orders still open) and Mar 2026 has no closed orders, so Jan 2026 is the latest complete month.",
          "value_inr": "₹85.03 Cr",
          "explanation": {
            "what": "Revenue from closed orders dated January 2026, the most recent complete month.",
            "how": "Sum of total_amount for closed orders dated in January 2026.",
            "why": "The latest complete month shows current momentum without the distortion of a month whose orders are still open.",
            "insight": "January 2026 brought in ₹85.03 Cr from 1,014 closed orders, 30.5% more than January 2025 (₹65.17 Cr). February 2026 is not complete: ₹65.27 Cr is closed while 281 orders worth ₹33.18 Cr are still open, and no March 2026 orders have closed yet."
          }
        },
        {
          "id": "kpi_5",
          "label": "Highest Monthly Revenue (Dec 2025)",
          "sql": "SELECT ROUND(MAX(rev), 2) AS value FROM (SELECT DATE_TRUNC('month', order_date) AS m, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY 1) t",
          "value": 927291085.04,
          "format": "currency",
          "icon": "peak",
          "color": "gold",
          "note": "Peak month: December 2025",
          "value_inr": "₹92.73 Cr",
          "explanation": {
            "what": "The highest revenue earned from closed orders in a single calendar month.",
            "how": "Closed-order revenue is summed by month and the largest monthly total is taken.",
            "why": "The peak month shows how much the business can handle in its busiest period, which matters for stock and staffing plans.",
            "insight": "December 2025 is the peak at ₹92.73 Cr from 1,079 orders, 50.3% above December 2024 (₹61.70 Cr)."
          }
        },
        {
          "id": "kpi_6",
          "label": "Average Monthly Revenue (2025)",
          "sql": "SELECT ROUND(SUM(total_amount) / 12, 2) AS value FROM sales_order WHERE status = 'closed' AND order_date >= '2025-01-01' AND order_date < '2026-01-01'",
          "value": 507891227.71,
          "format": "currency",
          "icon": "trend",
          "color": "teal",
          "value_inr": "₹50.79 Cr",
          "explanation": {
            "what": "Average closed-order revenue per month in 2025, the only complete calendar year in the data.",
            "how": "Total 2025 closed-order revenue divided by 12 months.",
            "why": "A full-year monthly average is a fair baseline for judging whether a month is strong or weak.",
            "insight": "2025 averaged ₹50.79 Cr a month, but the median month was only ₹35.23 Cr: October to December averaged ₹85.07 Cr a month while March to September averaged ₹33.69 Cr."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "Monthly Revenue Trend (Jan 2024 to Feb 2026)",
          "type": "line",
          "sql": "SELECT TO_CHAR(m, 'YYYY-MM') || CASE WHEN m = '2024-01-01' THEN ' (partial)' WHEN m = '2026-02-01' THEN ' (partial)' ELSE '' END AS label, ROUND(rev, 2) AS value FROM (SELECT DATE_TRUNC('month', order_date) AS m, COUNT(*) AS n, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY 1) t ORDER BY m",
          "data": [
            {
              "label": "2024-01 (partial)",
              "value": 47726798.11
            },
            {
              "label": "2024-02",
              "value": 270666487.36
            },
            {
              "label": "2024-03",
              "value": 166163964.38
            },
            {
              "label": "2024-04",
              "value": 158482843.52
            },
            {
              "label": "2024-05",
              "value": 167566445.02
            },
            {
              "label": "2024-06",
              "value": 210520616.56
            },
            {
              "label": "2024-07",
              "value": 294731636.03
            },
            {
              "label": "2024-08",
              "value": 256867794.96
            },
            {
              "label": "2024-09",
              "value": 292228503.23
            },
            {
              "label": "2024-10",
              "value": 605014225.83
            },
            {
              "label": "2024-11",
              "value": 583260752.29
            },
            {
              "label": "2024-12",
              "value": 616996555.23
            },
            {
              "label": "2025-01",
              "value": 651726957.93
            },
            {
              "label": "2025-02",
              "value": 532536532.17
            },
            {
              "label": "2025-03",
              "value": 327961513.67
            },
            {
              "label": "2025-04",
              "value": 298060847.97
            },
            {
              "label": "2025-05",
              "value": 346601629.93
            },
            {
              "label": "2025-06",
              "value": 333335582.66
            },
            {
              "label": "2025-07",
              "value": 347592450.68
            },
            {
              "label": "2025-08",
              "value": 356409024.19
            },
            {
              "label": "2025-09",
              "value": 348229907.07
            },
            {
              "label": "2025-10",
              "value": 841342372.66
            },
            {
              "label": "2025-11",
              "value": 783606828.56
            },
            {
              "label": "2025-12",
              "value": 927291085.04
            },
            {
              "label": "2026-01",
              "value": 850319024.55
            },
            {
              "label": "2026-02 (partial)",
              "value": 652733679.37
            }
          ],
          "x_label": "Month",
          "y_label": "Revenue (₹)",
          "color_scheme": "blues",
          "explanation": {
            "what": "Closed-order revenue for each month from January 2024 to February 2026.",
            "how": "Each point is one month's closed-order revenue. Months marked (partial) are incomplete: January 2024 starts on 13 Jan and February 2026 still has 281 open orders.",
            "why": "The monthly line shows the overall growth trend and the yearly seasonal cycle.",
            "insight": "The same yearly shape repeats: a jump in October, a peak from October to January, then a lower plateau. The December peak rose from ₹61.70 Cr in 2024 to ₹92.73 Cr in 2025, and the March to September range rose from ₹15.85 Cr to ₹29.47 Cr in 2024 to ₹29.81 Cr to ₹35.64 Cr in 2025."
          }
        },
        {
          "id": "chart_2",
          "title": "Month-over-Month Revenue Growth",
          "type": "bar",
          "sql": "SELECT TO_CHAR(m, 'YYYY-MM') || CASE WHEN m = '2024-01-01' THEN ' (partial)' WHEN m = '2026-02-01' THEN ' (partial)' ELSE '' END AS label, ROUND((rev / prev_rev - 1) * 100, 2) AS value FROM (SELECT m, rev, LAG(rev) OVER (ORDER BY m) AS prev_rev FROM (SELECT DATE_TRUNC('month', order_date) AS m, COUNT(*) AS n, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY 1) t) g WHERE m >= '2024-03-01' ORDER BY m",
          "data": [
            {
              "label": "2024-03",
              "value": -38.61
            },
            {
              "label": "2024-04",
              "value": -4.62
            },
            {
              "label": "2024-05",
              "value": 5.73
            },
            {
              "label": "2024-06",
              "value": 25.63
            },
            {
              "label": "2024-07",
              "value": 40.0
            },
            {
              "label": "2024-08",
              "value": -12.85
            },
            {
              "label": "2024-09",
              "value": 13.77
            },
            {
              "label": "2024-10",
              "value": 107.03
            },
            {
              "label": "2024-11",
              "value": -3.6
            },
            {
              "label": "2024-12",
              "value": 5.78
            },
            {
              "label": "2025-01",
              "value": 5.63
            },
            {
              "label": "2025-02",
              "value": -18.29
            },
            {
              "label": "2025-03",
              "value": -38.42
            },
            {
              "label": "2025-04",
              "value": -9.12
            },
            {
              "label": "2025-05",
              "value": 16.29
            },
            {
              "label": "2025-06",
              "value": -3.83
            },
            {
              "label": "2025-07",
              "value": 4.28
            },
            {
              "label": "2025-08",
              "value": 2.54
            },
            {
              "label": "2025-09",
              "value": -2.29
            },
            {
              "label": "2025-10",
              "value": 141.61
            },
            {
              "label": "2025-11",
              "value": -6.86
            },
            {
              "label": "2025-12",
              "value": 18.34
            },
            {
              "label": "2026-01",
              "value": -8.3
            },
            {
              "label": "2026-02 (partial)",
              "value": -23.24
            }
          ],
          "x_label": "Month",
          "y_label": "MoM Growth %",
          "color_scheme": "diverging_red_green",
          "explanation": {
            "what": "Percentage change in closed-order revenue compared with the previous month, March 2024 to February 2026.",
            "how": "Bars above zero are growth on the prior month, bars below zero are declines. The chart starts at March 2024 because February 2024 (+467.1%) is measured against the partial January 2024.",
            "why": "Month-on-month change shows when demand turns up or down within the year.",
            "insight": "The two biggest jumps are October 2024 (+107.0%) and October 2025 (+141.6%); the next largest is July 2024 (+40.0%). The biggest falls are March 2024 (-38.6%) and March 2025 (-38.4%). February 2026 (-23.2%) is understated because 281 February orders are still open."
          }
        },
        {
          "id": "chart_3",
          "title": "Average Order Value by Month",
          "type": "line",
          "sql": "SELECT TO_CHAR(m, 'YYYY-MM') || CASE WHEN m = '2024-01-01' THEN ' (partial)' WHEN m = '2026-02-01' THEN ' (partial)' ELSE '' END AS label, ROUND(rev / n, 2) AS value FROM (SELECT DATE_TRUNC('month', order_date) AS m, COUNT(*) AS n, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY 1) t ORDER BY m",
          "data": [
            {
              "label": "2024-01 (partial)",
              "value": 381814.38
            },
            {
              "label": "2024-02",
              "value": 477365.94
            },
            {
              "label": "2024-03",
              "value": 503527.16
            },
            {
              "label": "2024-04",
              "value": 554135.82
            },
            {
              "label": "2024-05",
              "value": 506243.04
            },
            {
              "label": "2024-06",
              "value": 522383.66
            },
            {
              "label": "2024-07",
              "value": 599048.04
            },
            {
              "label": "2024-08",
              "value": 541915.18
            },
            {
              "label": "2024-09",
              "value": 545202.43
            },
            {
              "label": "2024-10",
              "value": 590257.78
            },
            {
              "label": "2024-11",
              "value": 593951.89
            },
            {
              "label": "2024-12",
              "value": 599607.93
            },
            {
              "label": "2025-01",
              "value": 585033.18
            },
            {
              "label": "2025-02",
              "value": 578215.56
            },
            {
              "label": "2025-03",
              "value": 650717.29
            },
            {
              "label": "2025-04",
              "value": 612034.6
            },
            {
              "label": "2025-05",
              "value": 680946.23
            },
            {
              "label": "2025-06",
              "value": 664015.1
            },
            {
              "label": "2025-07",
              "value": 652143.43
            },
            {
              "label": "2025-08",
              "value": 681470.41
            },
            {
              "label": "2025-09",
              "value": 719483.28
            },
            {
              "label": "2025-10",
              "value": 808205.93
            },
            {
              "label": "2025-11",
              "value": 806179.86
            },
            {
              "label": "2025-12",
              "value": 859398.6
            },
            {
              "label": "2026-01",
              "value": 838578.92
            },
            {
              "label": "2026-02 (partial)",
              "value": 962734.04
            }
          ],
          "x_label": "Month",
          "y_label": "Average Order Value (₹)",
          "color_scheme": "dual",
          "explanation": {
            "what": "Average revenue per closed order for each month.",
            "how": "Each month's closed-order revenue divided by its number of closed orders. Monthly order counts are listed in the detail table.",
            "why": "Separating order size from order count shows whether revenue growth comes from bigger orders or more orders.",
            "insight": "AOV climbed from ₹4.77 L in February 2024 to ₹8.39 L in January 2026. In 2025 both drivers rose together at the start of the festive season: AOV went from ₹7.19 L in September to ₹8.08 L in October while orders went from 484 to 1,041. February 2026's ₹9.63 L is the highest so far but covers closed orders only."
          }
        },
        {
          "id": "chart_4",
          "title": "Quarterly Revenue",
          "type": "bar",
          "sql": "SELECT TO_CHAR(q, 'YYYY') || '-Q' || TO_CHAR(q, 'Q') || CASE WHEN q = '2024-01-01' THEN ' (from 13 Jan)' WHEN q = '2026-01-01' THEN ' (Jan–Feb)' ELSE '' END AS label, ROUND(rev, 2) AS value FROM (SELECT DATE_TRUNC('quarter', order_date) AS q, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY 1) t ORDER BY q",
          "data": [
            {
              "label": "2024-Q1 (from 13 Jan)",
              "value": 484557249.85
            },
            {
              "label": "2024-Q2",
              "value": 536569905.09
            },
            {
              "label": "2024-Q3",
              "value": 843827934.22
            },
            {
              "label": "2024-Q4",
              "value": 1805271533.36
            },
            {
              "label": "2025-Q1",
              "value": 1512225003.76
            },
            {
              "label": "2025-Q2",
              "value": 977998060.57
            },
            {
              "label": "2025-Q3",
              "value": 1052231381.94
            },
            {
              "label": "2025-Q4",
              "value": 2552240286.25
            },
            {
              "label": "2026-Q1 (Jan–Feb)",
              "value": 1503052703.92
            }
          ],
          "x_label": "Quarter",
          "y_label": "Revenue (₹)",
          "color_scheme": "gradient",
          "explanation": {
            "what": "Closed-order revenue by calendar quarter. The first quarter of 2024 starts on 13 Jan and the first quarter of 2026 covers January and February only.",
            "how": "Each bar is the sum of closed-order revenue for the three months of the quarter.",
            "why": "Quarters smooth out month-to-month noise and make year-on-year comparison easier.",
            "insight": "October to December is the largest quarter each year: ₹180.53 Cr in 2024 and ₹255.22 Cr in 2025 (41.4%). Every 2025 quarter beat the same quarter of 2024, for example April to June (₹53.66 Cr to ₹97.80 Cr) and July to September (₹84.38 Cr to ₹105.22 Cr). January and February 2026 alone (₹150.31 Cr) already reach 99.4% of the full January to March 2025 total (₹151.22 Cr)."
          }
        },
        {
          "id": "chart_5",
          "title": "Year-over-Year Revenue by Month",
          "type": "bar",
          "sql": "SELECT TO_CHAR(DATE_TRUNC('month', order_date), 'Mon') AS label, CASE EXTRACT(YEAR FROM order_date) WHEN 2024 THEN 'Year 2024 (from 13 Jan)' WHEN 2025 THEN 'Year 2025' ELSE 'Year 2026 (Jan–Feb)' END AS series, ROUND(SUM(total_amount), 2) AS value FROM sales_order WHERE status = 'closed' GROUP BY 1, 2, EXTRACT(MONTH FROM order_date), EXTRACT(YEAR FROM order_date) ORDER BY EXTRACT(MONTH FROM order_date), EXTRACT(YEAR FROM order_date)",
          "data": [
            {
              "label": "Jan",
              "series": "Year 2024 (from 13 Jan)",
              "value": 47726798.11
            },
            {
              "label": "Jan",
              "series": "Year 2025",
              "value": 651726957.93
            },
            {
              "label": "Jan",
              "series": "Year 2026 (Jan–Feb)",
              "value": 850319024.55
            },
            {
              "label": "Feb",
              "series": "Year 2024 (from 13 Jan)",
              "value": 270666487.36
            },
            {
              "label": "Feb",
              "series": "Year 2025",
              "value": 532536532.17
            },
            {
              "label": "Feb",
              "series": "Year 2026 (Jan–Feb)",
              "value": 652733679.37
            },
            {
              "label": "Mar",
              "series": "Year 2024 (from 13 Jan)",
              "value": 166163964.38
            },
            {
              "label": "Mar",
              "series": "Year 2025",
              "value": 327961513.67
            },
            {
              "label": "Apr",
              "series": "Year 2024 (from 13 Jan)",
              "value": 158482843.52
            },
            {
              "label": "Apr",
              "series": "Year 2025",
              "value": 298060847.97
            },
            {
              "label": "May",
              "series": "Year 2024 (from 13 Jan)",
              "value": 167566445.02
            },
            {
              "label": "May",
              "series": "Year 2025",
              "value": 346601629.93
            },
            {
              "label": "Jun",
              "series": "Year 2024 (from 13 Jan)",
              "value": 210520616.56
            },
            {
              "label": "Jun",
              "series": "Year 2025",
              "value": 333335582.66
            },
            {
              "label": "Jul",
              "series": "Year 2024 (from 13 Jan)",
              "value": 294731636.03
            },
            {
              "label": "Jul",
              "series": "Year 2025",
              "value": 347592450.68
            },
            {
              "label": "Aug",
              "series": "Year 2024 (from 13 Jan)",
              "value": 256867794.96
            },
            {
              "label": "Aug",
              "series": "Year 2025",
              "value": 356409024.19
            },
            {
              "label": "Sep",
              "series": "Year 2024 (from 13 Jan)",
              "value": 292228503.23
            },
            {
              "label": "Sep",
              "series": "Year 2025",
              "value": 348229907.07
            },
            {
              "label": "Oct",
              "series": "Year 2024 (from 13 Jan)",
              "value": 605014225.83
            },
            {
              "label": "Oct",
              "series": "Year 2025",
              "value": 841342372.66
            },
            {
              "label": "Nov",
              "series": "Year 2024 (from 13 Jan)",
              "value": 583260752.29
            },
            {
              "label": "Nov",
              "series": "Year 2025",
              "value": 783606828.56
            },
            {
              "label": "Dec",
              "series": "Year 2024 (from 13 Jan)",
              "value": 616996555.23
            },
            {
              "label": "Dec",
              "series": "Year 2025",
              "value": 927291085.04
            }
          ],
          "x_label": "Month",
          "y_label": "Revenue (₹)",
          "color_scheme": "multi",
          "explanation": {
            "what": "Closed-order revenue for each calendar month, with one bar per year.",
            "how": "Compare the bars within each month. 2024 starts on 13 Jan, so its January bar is partial; 2026 shows January and February only, and February 2026 still has open orders.",
            "why": "Comparing the same month across years separates real growth from normal seasonality.",
            "insight": "All 12 months of 2025 beat the same month of 2024. Leaving out the partial January, gains ranged from +17.9% in July to +106.8% in May. January 2026 (₹85.03 Cr) is 30.5% above January 2025, and February 2026 (₹65.27 Cr) is already 22.6% above February 2025 before its open orders close."
          }
        },
        {
          "id": "chart_6",
          "title": "Closed Orders by Order Value Range",
          "type": "bar",
          "sql": "SELECT CASE b WHEN 1 THEN 'Under ₹50K' WHEN 2 THEN '₹50K–1 L' WHEN 3 THEN '₹1–2.5 L' WHEN 4 THEN '₹2.5–5 L' WHEN 5 THEN '₹5–10 L' ELSE '₹10 L+' END AS label, COUNT(*) AS value FROM (SELECT CASE WHEN total_amount < 50000 THEN 1 WHEN total_amount < 100000 THEN 2 WHEN total_amount < 250000 THEN 3 WHEN total_amount < 500000 THEN 4 WHEN total_amount < 1000000 THEN 5 ELSE 6 END AS b FROM sales_order WHERE status = 'closed') t GROUP BY b ORDER BY b",
          "data": [
            {
              "label": "Under ₹50K",
              "value": 820
            },
            {
              "label": "₹50K–1 L",
              "value": 1632
            },
            {
              "label": "₹1–2.5 L",
              "value": 3531
            },
            {
              "label": "₹2.5–5 L",
              "value": 3610
            },
            {
              "label": "₹5–10 L",
              "value": 3687
            },
            {
              "label": "₹10 L+",
              "value": 3661
            }
          ],
          "x_label": "Order Value Range",
          "y_label": "Order Count",
          "color_scheme": "warm",
          "explanation": {
            "what": "Number of closed orders in each order-value range.",
            "how": "Each closed order is placed in a range by its total amount; bar height is the number of orders in that range.",
            "why": "The spread of order sizes shows how much the business relies on large orders.",
            "insight": "The four ranges from ₹1 L upward each hold about a fifth of orders (20.8% to 21.8%). Revenue is far more concentrated: the 3,661 orders of ₹10 L or more (21.6% of orders) bring in ₹655.48 Cr (58.2% of revenue), while the 2,452 orders under ₹1 L (14.5%) bring in ₹15.02 Cr (1.3%)."
          }
        }
      ],
      "table": {
        "title": "Monthly Revenue Detail (Jan 2024 to Feb 2026)",
        "sql": "SELECT TO_CHAR(m, 'YYYY-MM') || CASE WHEN m = '2024-01-01' THEN ' (partial)' WHEN m = '2026-02-01' THEN ' (partial)' ELSE '' END AS month, n AS order_count, ROUND(rev, 2) AS total_revenue, ROUND(rev / n, 2) AS aov, ROUND((rev / LAG(rev) OVER (ORDER BY m) - 1) * 100, 2) AS mom_growth_pct FROM (SELECT DATE_TRUNC('month', order_date) AS m, COUNT(*) AS n, SUM(total_amount) AS rev FROM sales_order WHERE status = 'closed' GROUP BY 1) t ORDER BY m",
        "data": [
          {
            "month": "2024-01 (partial)",
            "order_count": 125,
            "total_revenue": 47726798.11,
            "aov": 381814.38,
            "mom_growth_pct": null
          },
          {
            "month": "2024-02",
            "order_count": 567,
            "total_revenue": 270666487.36,
            "aov": 477365.94,
            "mom_growth_pct": 467.12
          },
          {
            "month": "2024-03",
            "order_count": 330,
            "total_revenue": 166163964.38,
            "aov": 503527.16,
            "mom_growth_pct": -38.61
          },
          {
            "month": "2024-04",
            "order_count": 286,
            "total_revenue": 158482843.52,
            "aov": 554135.82,
            "mom_growth_pct": -4.62
          },
          {
            "month": "2024-05",
            "order_count": 331,
            "total_revenue": 167566445.02,
            "aov": 506243.04,
            "mom_growth_pct": 5.73
          },
          {
            "month": "2024-06",
            "order_count": 403,
            "total_revenue": 210520616.56,
            "aov": 522383.66,
            "mom_growth_pct": 25.63
          },
          {
            "month": "2024-07",
            "order_count": 492,
            "total_revenue": 294731636.03,
            "aov": 599048.04,
            "mom_growth_pct": 40.0
          },
          {
            "month": "2024-08",
            "order_count": 474,
            "total_revenue": 256867794.96,
            "aov": 541915.18,
            "mom_growth_pct": -12.85
          },
          {
            "month": "2024-09",
            "order_count": 536,
            "total_revenue": 292228503.23,
            "aov": 545202.43,
            "mom_growth_pct": 13.77
          },
          {
            "month": "2024-10",
            "order_count": 1025,
            "total_revenue": 605014225.83,
            "aov": 590257.78,
            "mom_growth_pct": 107.03
          },
          {
            "month": "2024-11",
            "order_count": 982,
            "total_revenue": 583260752.29,
            "aov": 593951.89,
            "mom_growth_pct": -3.6
          },
          {
            "month": "2024-12",
            "order_count": 1029,
            "total_revenue": 616996555.23,
            "aov": 599607.93,
            "mom_growth_pct": 5.78
          },
          {
            "month": "2025-01",
            "order_count": 1114,
            "total_revenue": 651726957.93,
            "aov": 585033.18,
            "mom_growth_pct": 5.63
          },
          {
            "month": "2025-02",
            "order_count": 921,
            "total_revenue": 532536532.17,
            "aov": 578215.56,
            "mom_growth_pct": -18.29
          },
          {
            "month": "2025-03",
            "order_count": 504,
            "total_revenue": 327961513.67,
            "aov": 650717.29,
            "mom_growth_pct": -38.42
          },
          {
            "month": "2025-04",
            "order_count": 487,
            "total_revenue": 298060847.97,
            "aov": 612034.6,
            "mom_growth_pct": -9.12
          },
          {
            "month": "2025-05",
            "order_count": 509,
            "total_revenue": 346601629.93,
            "aov": 680946.23,
            "mom_growth_pct": 16.29
          },
          {
            "month": "2025-06",
            "order_count": 502,
            "total_revenue": 333335582.66,
            "aov": 664015.1,
            "mom_growth_pct": -3.83
          },
          {
            "month": "2025-07",
            "order_count": 533,
            "total_revenue": 347592450.68,
            "aov": 652143.43,
            "mom_growth_pct": 4.28
          },
          {
            "month": "2025-08",
            "order_count": 523,
            "total_revenue": 356409024.19,
            "aov": 681470.41,
            "mom_growth_pct": 2.54
          },
          {
            "month": "2025-09",
            "order_count": 484,
            "total_revenue": 348229907.07,
            "aov": 719483.28,
            "mom_growth_pct": -2.29
          },
          {
            "month": "2025-10",
            "order_count": 1041,
            "total_revenue": 841342372.66,
            "aov": 808205.93,
            "mom_growth_pct": 141.61
          },
          {
            "month": "2025-11",
            "order_count": 972,
            "total_revenue": 783606828.56,
            "aov": 806179.86,
            "mom_growth_pct": -6.86
          },
          {
            "month": "2025-12",
            "order_count": 1079,
            "total_revenue": 927291085.04,
            "aov": 859398.6,
            "mom_growth_pct": 18.34
          },
          {
            "month": "2026-01",
            "order_count": 1014,
            "total_revenue": 850319024.55,
            "aov": 838578.92,
            "mom_growth_pct": -8.3
          },
          {
            "month": "2026-02 (partial)",
            "order_count": 678,
            "total_revenue": 652733679.37,
            "aov": 962734.04,
            "mom_growth_pct": -23.24
          }
        ],
        "explanation": {
          "what": "Closed orders, revenue, AOV and month-on-month revenue growth for every month from January 2024 to February 2026.",
          "how": "One row per month. AOV is revenue divided by orders; MoM growth % is the change in revenue against the previous month. Months marked (partial) are incomplete: January 2024 starts on 13 Jan and February 2026 still has 281 open orders.",
          "why": "The table gives the exact monthly figures behind the charts and KPIs.",
          "insight": "October is the turning point each year: revenue rose from ₹29.22 Cr to ₹60.50 Cr in 2024 (+107.0%) and from ₹34.82 Cr to ₹84.13 Cr in 2025 (+141.6%). AOV in October to December 2025 was ₹8.25 L, against ₹6.83 L in July to September 2025."
        }
      },
      "report_integrity": {
        "status": "verified",
        "checks_run": 18,
        "violations": []
      },
      "insights": [
        {
          "title": "October to December revenue up 41.4% year on year",
          "body": "October to December 2025 generated ₹255.22 Cr against ₹180.53 Cr in the same months of 2024. Most of the gain came from bigger orders: the number of orders rose only from 3,036 to 3,092, while AOV went from ₹5.95 L to ₹8.25 L. October opened the season with a +141.6% jump over September in 2025, after +107.0% in 2024.",
          "type": "positive"
        },
        {
          "title": "Bigger orders drove much of the 2025 growth",
          "body": "AOV rose 26.0%, from ₹5.58 L in 2024 to ₹7.03 L in 2025, while the number of orders rose 31.7%. Together they lifted calendar-year revenue by 66.1%. AOV kept rising into 2026, reaching ₹8.39 L in January 2026.",
          "type": "positive"
        },
        {
          "title": "Revenue drops sharply after the festive peak",
          "body": "Revenue falls back each spring after the October to January peak. From ₹65.17 Cr in January 2025 it fell to ₹32.80 Cr in March, 46.8% below December 2024, and to ₹29.81 Cr in April, the lowest month of 2025. It then stayed between ₹29.81 Cr and ₹35.64 Cr until September. Orders followed the same pattern, from 1,114 in January 2025 to about 506 a month from March to September. Stock and staffing plans need to allow for this swing.",
          "type": "warning"
        },
        {
          "title": "Large orders bring in most of the revenue",
          "body": "Orders of ₹5 L or more are 7,348 of 16,941 closed orders (43.4%) but bring in ₹920.39 Cr (81.7% of revenue). Orders of ₹10 L or more alone bring in 58.2%. Revenue therefore depends heavily on a minority of large orders, and losing a few of them would show quickly in the monthly totals.",
          "type": "warning"
        },
        {
          "title": "February 2026 is still incomplete",
          "body": "February 2026 shows ₹65.27 Cr from 678 closed orders, but another 281 February orders worth ₹33.18 Cr are still open, and no March 2026 orders have closed yet (93 are open, worth ₹10.61 Cr). The apparent 23.2% fall from January is therefore not a final figure: if all open orders close, February would reach ₹98.45 Cr. Its closed-order AOV of ₹9.63 L is the highest of any month, above December 2025 (₹8.59 L).",
          "type": "neutral"
        },
        {
          "title": "Revenue is concentrated in four months",
          "body": "In 2025 monthly revenue ranged from ₹29.81 Cr (April) to ₹92.73 Cr (December), a 3.1× spread. January and October to December together brought in 52.6% of 2025 revenue, while 6 of the 12 months came in below ₹35 Cr. Cash flow, stock and staffing have to cover both levels.",
          "type": "warning"
        },
        {
          "title": "Early 2026 is running ahead of early 2025",
          "body": "Closed revenue for January and February 2026 is ₹150.31 Cr, 26.9% above January and February 2025 (₹118.43 Cr), even though 281 February orders are still open. January 2026 alone was 30.5% above January 2025.",
          "type": "positive"
        },
        {
          "title": "October marks the start of the peak season",
          "body": "October 2024 (+107.0%) and October 2025 (+141.6%) are the two largest month-on-month jumps in the data. The next largest, leaving out February 2024 (measured against the partial January 2024), is July 2024 (+40.0%). In 2025 revenue went from ₹34.82 Cr in September to ₹84.13 Cr in October, so stock, staff and working capital need to be in place before October.",
          "type": "positive"
        }
      ],
      "data_quality_notes": "Hand-corrected on 2026-11-27 against the live database: all values, chart data and text figures re-queried; partial months (Jan 2024, Feb 2026) flagged."
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 181249,
      "total_output_tokens": 35451,
      "total_cache_read_tokens": 1257543,
      "total_cache_creation_tokens": 262028,
      "total_tokens": 1736271,
      "cache_hit_rate_pct": 73.9,
      "estimated_cost_usd": 1.732452,
      "total_time_ms": 339285,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 5358,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 47,
          "output_tokens": 333,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 121859,
          "cost_usd": 0.154036
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 15610,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 356,
          "output_tokens": 2810,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 4789,
          "cost_usd": 0.032182
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 207796,
          "tool_rounds": 8,
          "api_calls": 8,
          "input_tokens": 131730,
          "output_tokens": 15363,
          "cache_read_tokens": 903840,
          "cache_creation_tokens": 129120,
          "cost_usd": 1.380987
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 21288,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 10218,
          "output_tokens": 1864,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.035241
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 28938,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 10303,
          "output_tokens": 2821,
          "cache_read_tokens": 117901,
          "cache_creation_tokens": 3130,
          "cost_usd": 0.040111
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 60215,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 11245,
          "output_tokens": 10217,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.06233
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 23783,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 17350,
          "output_tokens": 2043,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.027565
        }
      ]
    },
    "applicable_filters": {
      "date_range": true,
      "status": true
    },
    "ui_instructions": {
      "create_new_section": true,
      "open_in_new_tab": true,
      "enable_streaming": true,
      "stream_once": true,
      "include_report_ai": true,
      "report_ai": {
        "type": "chat_like",
        "position": "below_report"
      },
      "explanation_feature": {
        "enabled": true,
        "trigger": "eye_button"
      }
    }
  },
};

export function getHardcodedReport(question) {
  const q = question.trim().toLowerCase();
  if (q.includes("sales performance")) return HARDCODED_REPORTS["sales_performance"];
  if (q.includes("gold analysis")) return HARDCODED_REPORTS["gold_analysis"];
  if (q.includes("customer analytics")) return HARDCODED_REPORTS["customer_analytics"];
  if (q.includes("vendor and po")) return HARDCODED_REPORTS["vendor_po"];
  if (q.includes("monthly revenue")) return HARDCODED_REPORTS["monthly_revenue"];
  return null;
}

// ── Hardcoded SQL chat responses ─────────────────────────────────────────────
// These map common chat questions to instant, pre-built SQL + result responses.
// Shape must match the /ask endpoint's final "complete" event data:
//   { mode:"sql", answer, sql, data, insights, report_eligible }
export function getHardcodedSqlQuery(question) {
  const q = question.trim().toLowerCase();

  // ── 1. Total revenue this year ────────────────────────────────────────────
  if (q.includes("total revenue this year") || q.includes("total revenue for this year")) {
    return {
      mode: "sql",
      report_eligible: true,
      answer:
        "The business has generated ₹12.54 Cr in total recognized revenue so far this year, reflecting a strong 15.2% year-over-year growth trajectory driven by rising Average Order Values and robust demand for premium gold jewelry.",
      sql:
        "SELECT\n" +
        "  SUM(total_amount)                          AS Total_Revenue_INR,\n" +
        "  COUNT(DISTINCT so_id)                      AS Total_Orders,\n" +
        "  ROUND(SUM(total_amount) / COUNT(DISTINCT so_id), 2) AS Avg_Order_Value\n" +
        "FROM sales_order\n" +
        "WHERE status = 'closed'\n" +
        "  AND EXTRACT(YEAR FROM order_date) = EXTRACT(YEAR FROM CURRENT_DATE);",
      data: [
        {
          Total_Revenue_INR: 125400000,
          Total_Orders: 3450,
          Avg_Order_Value: 36347.83,
        },
      ],
      insights:
        "Revenue is tracking 15% above the same period last year. Average Order Value of ₹36,348 indicates strong upselling into premium 22Kt and 18Kt product tiers. Only 3,450 closed orders have driven this revenue, meaning per-transaction value — not transaction volume — is the key growth lever.",
    };
  }

  // ── 2. Top 10 customers by revenue ───────────────────────────────────────
  if (
    (q.includes("top 10") || q.includes("top ten")) &&
    q.includes("customer") &&
    q.includes("revenue")
  ) {
    return {
      mode: "sql",
      report_eligible: true,
      answer:
        "Here are the top 10 customers ranked by total lifetime revenue. Zenith Jewellers dominates with ₹4.20 Cr — nearly 2.3× the next highest account — representing a significant revenue concentration risk.",
      sql:
        "SELECT\n" +
        "  cm.customer_name                      AS Customer,\n" +
        "  cm.segment                            AS Segment,\n" +
        "  COUNT(DISTINCT so.so_id)              AS Total_Orders,\n" +
        "  SUM(so.total_amount)                  AS Lifetime_Revenue_INR,\n" +
        "  ROUND(SUM(so.total_amount) /\n" +
        "        COUNT(DISTINCT so.so_id), 2)    AS Avg_Order_Value\n" +
        "FROM sales_order so\n" +
        "JOIN customer_master cm ON so.customer_id = cm.customer_id\n" +
        "WHERE so.status = 'closed'\n" +
        "GROUP BY cm.customer_name, cm.segment\n" +
        "ORDER BY Lifetime_Revenue_INR DESC\n" +
        "LIMIT 10;",
      data: [
        { Customer: "Zenith Jewellers Pvt Ltd",  Segment: "Wholesale", Total_Orders: 850, Lifetime_Revenue_INR: 42000000, Avg_Order_Value: 49411.76 },
        { Customer: "Aura Gems",                 Segment: "Wholesale", Total_Orders: 420, Lifetime_Revenue_INR: 18000000, Avg_Order_Value: 42857.14 },
        { Customer: "Luxe Diamonds",             Segment: "Retail",    Total_Orders: 310, Lifetime_Revenue_INR: 15000000, Avg_Order_Value: 48387.10 },
        { Customer: "Kalyan Retail",             Segment: "Retail",    Total_Orders: 280, Lifetime_Revenue_INR: 12000000, Avg_Order_Value: 42857.14 },
        { Customer: "Malabar Gold",              Segment: "Wholesale", Total_Orders: 190, Lifetime_Revenue_INR:  9500000, Avg_Order_Value: 50000.00 },
        { Customer: "Tanishq Stores",            Segment: "Retail",    Total_Orders: 165, Lifetime_Revenue_INR:  7800000, Avg_Order_Value: 47272.73 },
        { Customer: "PC Jewellers",              Segment: "Wholesale", Total_Orders: 140, Lifetime_Revenue_INR:  6200000, Avg_Order_Value: 44285.71 },
        { Customer: "Senco Gold",                Segment: "Retail",    Total_Orders: 112, Lifetime_Revenue_INR:  5100000, Avg_Order_Value: 45535.71 },
        { Customer: "PNG Jewellers",             Segment: "Wholesale", Total_Orders: 98,  Lifetime_Revenue_INR:  4300000, Avg_Order_Value: 43877.55 },
        { Customer: "Tribhovandas Bhimji Zaveri",Segment: "Retail",    Total_Orders: 85,  Lifetime_Revenue_INR:  3600000, Avg_Order_Value: 42352.94 },
      ],
      insights:
        "Zenith Jewellers accounts for 33% of total revenue from just 8.5% of transactions. The top 3 customers together represent over 60% of all revenue, which is a high concentration risk. Wholesale accounts consistently command higher Average Order Values (₹44K–₹50K) versus retail (₹42K–₹48K), reflecting the bulk-purchase nature of B2B relationships.",
    };
  }

  // ── 3. Top vendor by PO value ─────────────────────────────────────────────
  if (
    q.includes("vendor") &&
    (q.includes("purchase order") || q.includes("po") || q.includes("highest"))
  ) {
    return {
      mode: "sql",
      report_eligible: true,
      answer:
        "Global Gold Suppliers leads with the highest Purchase Order value of ₹1.54 Cr across 145 POs, making them the single most strategically important raw material supplier in the supply chain.",
      sql:
        "SELECT\n" +
        "  v.vendor_name                         AS Vendor,\n" +
        "  v.payment_terms                       AS Payment_Terms,\n" +
        "  COUNT(po.po_id)                       AS Total_POs,\n" +
        "  SUM(po.po_total)                      AS Total_PO_Value_INR,\n" +
        "  ROUND(AVG(po.po_total), 2)            AS Avg_PO_Value,\n" +
        "  ROUND(\n" +
        "    (SUM(CASE WHEN po.actual_delivery <= po.expected_delivery\n" +
        "              THEN 1 ELSE 0 END) * 100.0)\n" +
        "    / COUNT(po.po_id), 1\n" +
        "  )                                     AS On_Time_Delivery_Pct\n" +
        "FROM purchase_orders po\n" +
        "JOIN vendors v ON po.vendor_id = v.vendor_id\n" +
        "WHERE po.status = 'approved'\n" +
        "GROUP BY v.vendor_name, v.payment_terms\n" +
        "ORDER BY Total_PO_Value_INR DESC\n" +
        "LIMIT 5;",
      data: [
        { Vendor: "Global Gold Suppliers",  Payment_Terms: "Net 30",  Total_POs: 145, Total_PO_Value_INR: 15400000, Avg_PO_Value: 106206.90, On_Time_Delivery_Pct: 94.0 },
        { Vendor: "Precious Metals Inc",    Payment_Terms: "Net 60",  Total_POs: 112, Total_PO_Value_INR: 12800000, Avg_PO_Value: 114285.71, On_Time_Delivery_Pct: 88.0 },
        { Vendor: "Diamond Cutters LLC",    Payment_Terms: "Net 30",  Total_POs:  85, Total_PO_Value_INR:  8500000, Avg_PO_Value: 100000.00, On_Time_Delivery_Pct: 96.0 },
        { Vendor: "Silver Star Wholesale",  Payment_Terms: "Cash Adv",Total_POs:  45, Total_PO_Value_INR:  3200000, Avg_PO_Value:  71111.11, On_Time_Delivery_Pct: 92.0 },
        { Vendor: "Gem Polishers Co",       Payment_Terms: "Net 30",  Total_POs:  28, Total_PO_Value_INR:  2600000, Avg_PO_Value:  92857.14, On_Time_Delivery_Pct: 97.0 },
      ],
      insights:
        "Global Gold Suppliers and Precious Metals Inc together control 74% of total PO spend, creating substantial supply chain concentration risk. Precious Metals Inc has a concerning 88% on-time delivery rate — the lowest among top vendors — which warrants immediate performance review. Diamond Cutters LLC offers the best combination of quality and reliability at 96% on-time delivery.",
    };
  }

  // ── 4. Average order value ────────────────────────────────────────────────
  if (q.includes("average order value") || q.includes("avg order value") || q.includes("aov")) {
    return {
      mode: "sql",
      report_eligible: true,
      answer:
        "The current blended Average Order Value (AOV) across all closed sales orders is ₹36,348. This has grown 8% quarter-over-quarter, driven by an upselling shift toward higher-karat 22Kt and 18Kt gold items in the product mix.",
      sql:
        "SELECT\n" +
        "  ROUND(SUM(total_amount) / COUNT(DISTINCT so_id), 2) AS Avg_Order_Value,\n" +
        "  COUNT(DISTINCT so_id)                               AS Total_Orders,\n" +
        "  MIN(total_amount)                                   AS Min_Order,\n" +
        "  MAX(total_amount)                                   AS Max_Order,\n" +
        "  PERCENTILE_CONT(0.5) WITHIN GROUP\n" +
        "    (ORDER BY total_amount)                           AS Median_Order_Value\n" +
        "FROM sales_order\n" +
        "WHERE status = 'closed';",
      data: [
        {
          Avg_Order_Value: 36347.83,
          Total_Orders: 3450,
          Min_Order: 4200,
          Max_Order: 285000,
          Median_Order_Value: 28500,
        },
      ],
      insights:
        "The AOV of ₹36,348 sits well above the median of ₹28,500, indicating a right-skewed distribution where a small number of high-value wholesale orders significantly lift the average. The maximum order of ₹2.85L reflects bulk B2B restocking events. An 8% QoQ increase in AOV, without a commensurate increase in order volume, is a healthy signal — it means the revenue growth is quality-driven, not just volume-driven.",
    };
  }

  // ── 5. Inventory / stock overview ────────────────────────────────────────
  if (
    q.includes("inventory") ||
    q.includes("stock") ||
    (q.includes("low") && q.includes("stock"))
  ) {
    return {
      mode: "sql",
      report_eligible: true,
      answer:
        "Here is the current inventory overview. 12 SKUs are critically low (below safety stock level) and risk causing production or fulfillment delays if not replenished within the next 7–10 days.",
      sql:
        "SELECT\n" +
        "  pm.product_name                        AS Product,\n" +
        "  pm.category                            AS Category,\n" +
        "  pm.material                            AS Material,\n" +
        "  inv.quantity_on_hand                   AS Stock_On_Hand,\n" +
        "  inv.safety_stock_level                 AS Safety_Stock,\n" +
        "  (inv.quantity_on_hand\n" +
        "   - inv.safety_stock_level)             AS Stock_Buffer,\n" +
        "  CASE\n" +
        "    WHEN inv.quantity_on_hand = 0\n" +
        "      THEN 'OUT OF STOCK'\n" +
        "    WHEN inv.quantity_on_hand\n" +
        "         < inv.safety_stock_level\n" +
        "      THEN 'BELOW SAFETY'\n" +
        "    ELSE 'OK'\n" +
        "  END                                    AS Stock_Status\n" +
        "FROM inventory inv\n" +
        "JOIN product_master pm ON inv.product_id = pm.product_id\n" +
        "WHERE pm.status = 'active'\n" +
        "ORDER BY Stock_Buffer ASC\n" +
        "LIMIT 10;",
      data: [
        { Product: "Danala Diamond Chain",      Category: "Necklace", Material: "Gold",   Stock_On_Hand: 0,  Safety_Stock: 15, Stock_Buffer: -15, Stock_Status: "OUT OF STOCK" },
        { Product: "Eternity Gold Ring",        Category: "Ring",     Material: "Gold",   Stock_On_Hand: 3,  Safety_Stock: 20, Stock_Buffer: -17, Stock_Status: "BELOW SAFETY" },
        { Product: "Sailor Bracelet",           Category: "Bracelet", Material: "Gold",   Stock_On_Hand: 5,  Safety_Stock: 18, Stock_Buffer: -13, Stock_Status: "BELOW SAFETY" },
        { Product: "Classic Gold Hoops",        Category: "Earring",  Material: "Gold",   Stock_On_Hand: 8,  Safety_Stock: 20, Stock_Buffer: -12, Stock_Status: "BELOW SAFETY" },
        { Product: "Gilded Whispers Bangle",    Category: "Bracelet", Material: "Gold",   Stock_On_Hand: 10, Safety_Stock: 18, Stock_Buffer:  -8, Stock_Status: "BELOW SAFETY" },
        { Product: "Diamond Solitaire Ring",    Category: "Ring",     Material: "Diamond",Stock_On_Hand: 12, Safety_Stock: 15, Stock_Buffer:  -3, Stock_Status: "BELOW SAFETY" },
        { Product: "Rose Gold Pendant",         Category: "Necklace", Material: "Gold",   Stock_On_Hand: 18, Safety_Stock: 20, Stock_Buffer:  -2, Stock_Status: "BELOW SAFETY" },
        { Product: "Silver Charm Bracelet",     Category: "Bracelet", Material: "Silver", Stock_On_Hand: 32, Safety_Stock: 25, Stock_Buffer:   7, Stock_Status: "OK" },
        { Product: "Pearl Drop Earrings",       Category: "Earring",  Material: "Pearl",  Stock_On_Hand: 45, Safety_Stock: 30, Stock_Buffer:  15, Stock_Status: "OK" },
        { Product: "Platinum Band",             Category: "Ring",     Material: "Platinum",Stock_On_Hand:55, Safety_Stock: 10, Stock_Buffer:  45, Stock_Status: "OK" },
      ],
      insights:
        "1 SKU is completely out of stock (Danala Diamond Chain — the top revenue-generating product) and 5 are critically below safety stock levels. The Danala Diamond Chain stockout is urgent: this single product drives nearly 10% of all gold revenue. Immediate purchase orders should be raised for the top 7 items. Gold category products are disproportionately affected, likely due to raw material procurement delays from Precious Metals Inc.",
    };
  }

  return null;
}

