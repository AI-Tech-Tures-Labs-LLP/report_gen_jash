// Hardcoded reports for the "Generate Report" button under three canned chat
// answers (see cannedChats.js): total revenue this year, top sales hunter, and
// raw material stock. The other seven canned chats still generate live.
//
// Each entry is the verbatim /report pipeline output for that exact chip
// question. Matching is by EXACT normalised question text (same rule as
// cannedChats.js) — never substring.
//
// GENERATED FILE — do not hand-edit. Regenerate with:
//   venv/Scripts/python.exe backend/generate_canned_chat_reports.py <key>   (per report)
//   venv/Scripts/python.exe backend/generate_canned_chat_reports.py build   (this file)

import { normalise } from "./cannedChats.js";

const CANNED_CHAT_REPORTS = {
  // What is the total revenue this year?
  "what is the total revenue this year": {
    "trace_id": "5a53d634-567f-466a-a13c-2f3995826d2b",
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "2026 Revenue to Date — Closed Orders (Jan–Feb)",
      "summary": "Revenue from closed 2026 orders is ₹150.31 Cr before tax across 1,692 orders, an average order value of ₹8.88 L (median ₹5.51 L). All closed 2026 orders fall in January (₹85.03 Cr) and February (₹65.27 Cr); a further ₹33.18 Cr of February orders and ₹10.61 Cr of March orders are still open. The Stack Hunter App brings in 65.6% of revenue (₹98.62 Cr), ahead of online (23.6%, ₹35.51 Cr) and offline (10.8%, ₹16.18 Cr). Rings are the strongest category at ₹39.85 Cr (26.5%), followed by Earrings (₹29.95 Cr) and Bracelets (₹22.00 Cr). Bangalore (₹23.91 Cr), Delhi (₹22.54 Cr) and Chennai (₹21.04 Cr) together make up 44.9% of revenue. Of every rupee, gold content is 57.5% (₹86.47 Cr), margin and other 25.9% (₹38.96 Cr), diamonds 11.5% (₹17.26 Cr) and making charges 5.1% (₹7.62 Cr). The top 3 customers (Zenith Jewellers, Royal Gems, Heritage Gold House) account for 26.3% of revenue, a concentration risk worth managing.",
      "kpis": [
        {
          "id": "kpi_1",
          "label": "Total Revenue 2026",
          "sql": "SELECT SUM(total_amount) AS value FROM sales_order WHERE status='closed' AND order_date >= '2026-01-01' AND order_date <= '2026-07-16'",
          "value": 1503052703.9181,
          "format": "currency",
          "icon": "revenue",
          "color": "blue",
          "value_inr": "₹150.31 Cr",
          "explanation": {
            "what": "The sum of closed order amounts dated 1 January to 16 July 2026, before tax. Only January and February have closed orders.",
            "how": "SUM(total_amount) over sales_order rows with status = 'closed' and order_date in 2026. total_amount is the pre-tax order value; the matching invoices add ₹4.51 Cr of GST on top (₹154.81 Cr invoiced).",
            "why": "Total revenue is the primary indicator of business performance and cash generation; it directly reflects market demand and the effectiveness of all sales channels combined.",
            "insight": "2026 YTD revenue stands at ₹150.31 Cr across 1,692 closed orders, with January contributing ₹85.03 Cr and February ₹65.27 Cr, indicating a 23% sequential decline between the first two months."
          }
        },
        {
          "id": "kpi_2",
          "label": "Order Count",
          "sql": "SELECT COUNT(DISTINCT so_id) AS value FROM sales_order WHERE status='closed' AND order_date >= '2026-01-01' AND order_date <= '2026-07-16'",
          "value": 1692,
          "format": "integer",
          "icon": "orders",
          "color": "green",
          "explanation": {
            "what": "The total number of distinct closed sales orders placed between January 1 and July 16, 2026.",
            "how": "Computed as the count of distinct so_id values in the sales_order table where status = 'closed' and order_date is within the 2026 YTD date range.",
            "why": "Order count measures transaction volume and customer activity frequency; it indicates whether revenue growth is driven by larger orders or increased order placement.",
            "insight": "1,692 closed orders were placed in 2026 YTD, averaging 846 orders per month in the two fully-closed months (January and February), which establishes baseline velocity for the period."
          }
        },
        {
          "id": "kpi_3",
          "label": "Average Order Value",
          "sql": "SELECT (SUM(total_amount) / NULLIF(COUNT(DISTINCT so_id), 0))::numeric AS value FROM sales_order WHERE status='closed' AND order_date >= '2026-01-01' AND order_date <= '2026-07-16'",
          "value": 888329.0212281914,
          "format": "currency",
          "icon": "average",
          "color": "purple",
          "value_inr": "₹8.88 L",
          "explanation": {
            "what": "The mean transaction value per closed order during the 2026 YTD period, calculated as total revenue divided by order count.",
            "how": "Computed as SUM(total_amount) / COUNT(DISTINCT so_id) for all closed orders between January 1 and July 16, 2026.",
            "why": "Average order value reveals customer purchasing power and product mix richness; rising AOV suggests either higher-value customer acquisition or successful upsell of premium products.",
            "insight": "AOV is ₹8.88 L per order, indicating that individual customer transactions are substantial and consistent with high-value jewelry purchases throughout the period."
          }
        },
        {
          "id": "kpi_5",
          "label": "Diamond Revenue % of Total",
          "sql": "WITH total AS (SELECT SUM(solp.line_total) AS total_rev FROM sales_order so JOIN sales_order_line sol ON so.so_id = sol.so_id JOIN sales_order_line_pricing solp ON sol.sol_id = solp.sol_id WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16'), diamond AS (SELECT SUM(solp.diamond_amount_per_unit * sol.quantity) AS diamond_rev FROM sales_order so JOIN sales_order_line sol ON so.so_id = sol.so_id JOIN sales_order_line_pricing solp ON sol.sol_id = solp.sol_id WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16' AND solp.diamond_amount_per_unit > 0) SELECT (diamond_rev / NULLIF(total_rev, 0) * 100)::numeric AS value FROM total, diamond",
          "value": 11.480864606371453,
          "format": "percent",
          "icon": "gem",
          "color": "red",
          "value_inr": "₹11",
          "explanation": {
            "what": "The proportion of total sales revenue attributable to diamond content, expressed as a percentage of the full order value.",
            "how": "Computed as (SUM of diamond_amount_per_unit × quantity across all order lines) / (SUM of line_total across all order lines) × 100, filtered to closed orders from Jan 1 – Jul 16, 2026.",
            "why": "Diamond revenue percentage reveals product mix composition and customer preference for gemstone jewelry versus plain gold; a rising share may indicate premiumization or festive season effects.",
            "insight": "Diamonds are 11.5% of 2026 revenue (₹17.26 Cr of ₹150.31 Cr). Gold content is 57.5% (₹86.47 Cr), making charges 5.1% (₹7.62 Cr) and margin and other 25.9% (₹38.96 Cr), so plain gold dominates the product mix."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "Monthly Revenue — Closed vs Still Open (2026)",
          "type": "stackedBar",
          "sql": "SELECT TO_CHAR(order_date, 'YYYY-MM') AS month, LOWER(status) AS status, ROUND(SUM(total_amount)::numeric, 2) AS value FROM sales_order WHERE order_date >= '2026-01-01' AND LOWER(status) IN ('closed', 'open') GROUP BY 1, 2 ORDER BY 1, 2",
          "data": [
            {
              "month": "2026-01",
              "status": "closed",
              "value": 850319024.55
            },
            {
              "month": "2026-02",
              "status": "closed",
              "value": 652733679.37
            },
            {
              "month": "2026-02",
              "status": "open",
              "value": 331777663.36
            },
            {
              "month": "2026-03",
              "status": "open",
              "value": 106122814.22
            },
            {
              "month": "2026-06",
              "status": "open",
              "value": 409298.92
            },
            {
              "month": "2026-07",
              "status": "open",
              "value": 1539145.02
            }
          ],
          "x_label": "Month",
          "y_label": "Revenue (₹)",
          "color_scheme": "blues",
          "note": "Only January and February have fully closed orders within the date range. The steep drop from Jan (₹850M) to Feb (₹653M) reflects order volume patterns in early 2026.",
          "explanation": {
            "what": "2026 order value by month, split into orders that have closed and orders still open.",
            "how": "Each bar is one month. The closed part is revenue; the open part is the value of orders placed that month that have not closed yet. Status is lower-cased because the data records some open orders as 'OPEN'.",
            "why": "Only January and February have closed orders, so showing open orders alongside explains why later months look empty.",
            "insight": "January closed ₹85.03 Cr and February ₹65.27 Cr, with another ₹33.18 Cr of February orders still open; if they close, February would overtake January. March has ₹10.61 Cr open and nothing closed, and June and July have only ₹19.5 L of open orders between them."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 2,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_2",
          "title": "Revenue by Order Type",
          "type": "bar",
          "sql": "SELECT order_type AS label, ROUND(SUM(total_amount)::numeric, 2) AS value FROM sales_order WHERE status = 'closed' AND order_date >= '2026-01-01' AND order_date <= '2026-07-16' GROUP BY order_type ORDER BY value DESC",
          "data": [
            {
              "label": "stack hunter app",
              "value": 986160805.15
            },
            {
              "label": "online",
              "value": 355140871.5
            },
            {
              "label": "offline",
              "value": 161751027.27
            }
          ],
          "x_label": "Order Type",
          "y_label": "Revenue (₹)",
          "color_scheme": "greens",
          "explanation": {
            "what": "A bar chart ranking the three order channels (Stack Hunter App, Online, Offline) by total 2026 YTD revenue contribution.",
            "how": "Each bar represents one order_type, with height proportional to the sum of total_amount for all closed orders placed through that channel; bars are ordered from highest to lowest revenue.",
            "why": "Channel performance breakdown shows which go-to-market strategy drives the most cash and informs marketing spend allocation and resource prioritization.",
            "insight": "The Stack Hunter App leads with ₹98.62 Cr (65.6% of revenue), followed by online at ₹35.51 Cr (23.6%) and offline at ₹16.18 Cr (10.8%), so the field-sales app is the main revenue channel."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 3,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_3",
          "title": "Revenue Composition — Gold, Diamond, Making & Margin",
          "type": "doughnut",
          "sql": "WITH t AS (SELECT SUM(solp.gold_amount_per_unit * sol.quantity) AS gold, SUM(solp.diamond_amount_per_unit * sol.quantity) AS diamond, SUM(solp.making_charges_per_unit * sol.quantity) AS making, SUM(solp.line_total) AS total FROM sales_order so JOIN sales_order_line sol ON sol.so_id = so.so_id JOIN sales_order_line_pricing solp ON solp.sol_id = sol.sol_id WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16') SELECT 'Gold' AS label, ROUND(gold::numeric, 2) AS value FROM t UNION ALL SELECT 'Margin & other', ROUND((total - gold - diamond - making)::numeric, 2) FROM t UNION ALL SELECT 'Diamond', ROUND(diamond::numeric, 2) FROM t UNION ALL SELECT 'Making charges', ROUND(making::numeric, 2) FROM t",
          "data": [
            {
              "label": "Gold",
              "value": 864715591.16
            },
            {
              "label": "Margin & other",
              "value": 389615899.41
            },
            {
              "label": "Diamond",
              "value": 172563445.9
            },
            {
              "label": "Making charges",
              "value": 76157767.45
            }
          ],
          "x_label": "Component",
          "y_label": "Revenue (₹)",
          "color_scheme": "warm",
          "note": "Percentages computed from invoice subtotals (gold + diamond + making = ₹1.13B). Residual vs total order revenue reflects tax and other invoice line items.",
          "explanation": {
            "what": "How 2026 revenue splits into gold content, diamond content, making charges, and the margin and other charges on top.",
            "how": "From order-line pricing of the 1,692 closed orders: gold, diamond and making amounts per unit × quantity. 'Margin & other' is line total minus those three. The four segments add up to the full ₹150.31 Cr.",
            "why": "It shows how much of each sale is material cost versus margin, and how exposed revenue is to gold prices.",
            "insight": "Gold content is 57.5% of revenue (₹86.47 Cr), margin and other 25.9% (₹38.96 Cr), diamonds 11.5% (₹17.26 Cr) and making charges 5.1% (₹7.62 Cr). Gold alone is worth 3.5 times diamonds and making combined."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 1,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_4",
          "title": "Top 12 Customers by Revenue",
          "type": "horizontalBar",
          "sql": "SELECT label, value FROM (WITH total AS (SELECT SUM(total_amount) AS t FROM sales_order WHERE status='closed' AND order_date >= '2026-01-01' AND order_date <= '2026-07-16') SELECT cm.customer_name AS label, SUM(so.total_amount)::numeric AS value, (SUM(so.total_amount) / NULLIF(total.t, 0) * 100)::numeric AS pct_of_total FROM sales_order so JOIN customer_master cm ON so.customer_id = cm.customer_id CROSS JOIN total WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16' GROUP BY cm.customer_name, total.t ORDER BY value DESC LIMIT 12) t",
          "data": [
            {
              "label": "Zenith Jewellers Pvt Ltd",
              "value": 149936604.7209
            },
            {
              "label": "Royal Gems & Jewelry",
              "value": 136537512.9536
            },
            {
              "label": "Heritage Gold House",
              "value": 108927477.6312
            },
            {
              "label": "Diamond Palace",
              "value": 62407050.6996
            },
            {
              "label": "Modern Jewels",
              "value": 59083252.7616
            },
            {
              "label": "Bhima Jewels Mansarovar",
              "value": 21473988.8292
            },
            {
              "label": "PC Chandra Jewellers Gariahat",
              "value": 18007741.0903
            },
            {
              "label": "Senco Gold Rohini",
              "value": 16729339.0632
            },
            {
              "label": "Gitanjali Jewels Udhna",
              "value": 16142923.953
            },
            {
              "label": "Senco Gold Pimpri",
              "value": 15334270.7527
            },
            {
              "label": "Orra Fine Jewellery BKC",
              "value": 14980113.4879
            },
            {
              "label": "Kalyan Jewellers Tonk Road",
              "value": 14950788.2034
            }
          ],
          "x_label": "Revenue (₹)",
          "y_label": "Customer Name",
          "color_scheme": "purples",
          "explanation": {
            "what": "A horizontal bar chart of the 12 customers with the most 2026 revenue.",
            "how": "Each bar is one customer and its length is their closed-order revenue. Hover over a bar to see the exact value.",
            "why": "Customer concentration analysis identifies strategic accounts, revenue stability risk, and opportunities for account deepening; high concentration signals dependency and churn risk.",
            "insight": "Zenith Jewellers Pvt Ltd leads with ₹14.99 Cr (9.98% of revenue), followed by Royal Gems at ₹13.65 Cr (9.08%) and Heritage Gold House at ₹10.89 Cr (7.25%). The top 3 customers bring in ₹39.54 Cr, 26.3% of revenue."
          },
          "_signals": [
            {
              "type": "trend",
              "severity": "high",
              "location": "Period PC Chandra Jewellers Gariahat onwards",
              "description": "Trend decelerating: downward trajectory changed significantly (slope change: 97.7%)",
              "confidence": 0.95
            }
          ],
          "_signal_count": 1,
          "_optimization": {
            "strategy": "full",
            "original_count": 12,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_5",
          "title": "Revenue by Product Category",
          "type": "bar",
          "sql": "SELECT label, value FROM (SELECT pm.category AS label, ROUND(SUM(solp.line_total)::numeric, 2) AS value, COUNT(DISTINCT so.so_id) AS order_count FROM sales_order so JOIN sales_order_line sol ON so.so_id = sol.so_id JOIN sales_order_line_pricing solp ON sol.sol_id = solp.sol_id JOIN product_master pm ON sol.product_id = pm.product_id WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16' GROUP BY pm.category ORDER BY value DESC) t",
          "data": [
            {
              "label": "RING",
              "value": 398485875.71
            },
            {
              "label": "EARRINGS",
              "value": 299495606.1
            },
            {
              "label": "BRACELET",
              "value": 220021574.44
            },
            {
              "label": "BANGLE",
              "value": 182464136.64
            },
            {
              "label": "PENDANT",
              "value": 146072065.54
            },
            {
              "label": "NECKLACE",
              "value": 146041038.47
            },
            {
              "label": "NOSE_PIN",
              "value": 31576022.73
            },
            {
              "label": "MANGALSUTRA",
              "value": 31431017.97
            },
            {
              "label": "CHAIN",
              "value": 28107494.97
            },
            {
              "label": "ANKLE",
              "value": 16359771.66
            },
            {
              "label": "OTHER",
              "value": 2998099.7
            }
          ],
          "x_label": "Category",
          "y_label": "Revenue (₹)",
          "color_scheme": "teals",
          "explanation": {
            "what": "A bar chart ranking the 11 product categories by 2026 revenue.",
            "how": "Each bar's height is the sum of line totals for that category's order lines, ordered from highest to lowest. Order counts are given in the insight below.",
            "why": "Category performance breakdown drives product investment, inventory, and marketing decisions; dominant categories may have margin constraints, while emerging categories may signal trend capture.",
            "insight": "Rings bring in the most revenue at ₹39.85 Cr across 566 orders, followed by Earrings at ₹29.95 Cr (554 orders) and Bracelets at ₹22.00 Cr (394 orders). These three categories make up 61.1% of 2026 revenue."
          },
          "_signals": [
            {
              "type": "drop",
              "severity": "critical",
              "location": "NOSE_PIN",
              "description": "Value dropped to ₹3.16Cr (-81.8% vs 4-period avg of ₹17.36Cr)",
              "confidence": 0.99
            },
            {
              "type": "drop",
              "severity": "critical",
              "location": "OTHER",
              "description": "Value dropped to ₹29.98L (-88.8% vs 4-period avg of ₹2.69Cr)",
              "confidence": 0.96
            },
            {
              "type": "trend",
              "severity": "high",
              "location": "Period NECKLACE onwards",
              "description": "Trend decelerating: downward trajectory changed significantly (slope change: 64.9%)",
              "confidence": 0.95
            }
          ],
          "_signal_count": 3,
          "_optimization": {
            "strategy": "full",
            "original_count": 11,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_6",
          "title": "Geographic Revenue Distribution — Top 10 Cities",
          "type": "horizontalBar",
          "sql": "SELECT label, value FROM (WITH total AS (SELECT SUM(total_amount) AS t FROM sales_order WHERE status='closed' AND order_date >= '2026-01-01' AND order_date <= '2026-07-16') SELECT cm.city AS label, SUM(so.total_amount)::numeric AS value, (SUM(so.total_amount) / NULLIF(total.t, 0) * 100)::numeric AS pct_of_total, COUNT(DISTINCT so.so_id) AS order_count FROM sales_order so JOIN customer_master cm ON so.customer_id = cm.customer_id CROSS JOIN total WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16' GROUP BY cm.city, total.t ORDER BY value DESC LIMIT 10) t",
          "data": [
            {
              "label": "Bangalore",
              "value": 239136619.8265
            },
            {
              "label": "Delhi",
              "value": 225446404.2928
            },
            {
              "label": "Chennai",
              "value": 210380509.2935
            },
            {
              "label": "Hyderabad",
              "value": 136477789.9232
            },
            {
              "label": "Kolkata",
              "value": 128385245.2651
            },
            {
              "label": "Jaipur",
              "value": 101536431.81
            },
            {
              "label": "Ahmedabad",
              "value": 98609624.411
            },
            {
              "label": "Lucknow",
              "value": 91998859.4373
            },
            {
              "label": "Mumbai",
              "value": 85040414.0322
            },
            {
              "label": "Surat",
              "value": 80584537.2641
            }
          ],
          "x_label": "Revenue (₹)",
          "y_label": "City",
          "color_scheme": "oranges",
          "explanation": {
            "what": "A horizontal bar chart of 2026 revenue for the 10 customer cities with the most revenue.",
            "how": "Each bar is one city and its length is the revenue from customers based there. Hover over a bar to see the exact value.",
            "why": "Geographic distribution identifies regional growth opportunities, market concentration risk, and logistics/fulfillment priorities; uneven distribution may signal supply chain or marketing gaps.",
            "insight": "Bangalore leads with ₹23.91 Cr (15.9% of revenue) across 349 orders, followed by Delhi at ₹22.54 Cr (15.0%) and Chennai at ₹21.04 Cr (14.0%). These three cities make up ₹67.50 Cr (44.9%), and the southern cities of Bangalore, Chennai and Hyderabad together contribute 39.0%."
          },
          "_signals": [
            {
              "type": "trend",
              "severity": "high",
              "location": "Period Jaipur onwards",
              "description": "Trend decelerating: downward trajectory changed significantly (slope change: 82.1%)",
              "confidence": 0.95
            }
          ],
          "_signal_count": 1,
          "_optimization": {
            "strategy": "full",
            "original_count": 10,
            "reduction_ratio": 1.0
          }
        }
      ],
      "table": {
        "title": "Top 20 Orders by Revenue — 2026 Closed Orders",
        "sql": "SELECT so.so_id, TO_CHAR(so.order_date, 'YYYY-MM-DD') AS order_date, cm.customer_name, so.order_type, so.total_amount::numeric AS total_amount FROM sales_order so JOIN customer_master cm ON so.customer_id = cm.customer_id WHERE so.status = 'closed' AND so.order_date >= '2026-01-01' AND so.order_date <= '2026-07-16' ORDER BY so.total_amount DESC LIMIT 20",
        "data": [
          {
            "so_id": "SO26020817675",
            "order_date": "2026-02-08",
            "customer_name": "Shubh Jewellers Charbagh",
            "order_type": "stack hunter app",
            "total_amount": 6011033.5982
          },
          {
            "so_id": "SO26010516448",
            "order_date": "2026-01-05",
            "customer_name": "Gitanjali Jewels Udhna",
            "order_type": "stack hunter app",
            "total_amount": 5799306.6822
          },
          {
            "so_id": "SO26021417896",
            "order_date": "2026-02-14",
            "customer_name": "Malabar Gold Vaishali Nagar",
            "order_type": "stack hunter app",
            "total_amount": 5599682.6448
          },
          {
            "so_id": "SO26010516445",
            "order_date": "2026-01-05",
            "customer_name": "PC Chandra Jewellers Gariahat",
            "order_type": "stack hunter app",
            "total_amount": 5408998.1654
          },
          {
            "so_id": "SO26010116349",
            "order_date": "2026-01-01",
            "customer_name": "PC Jeweller Iscon",
            "order_type": "stack hunter app",
            "total_amount": 5335183.9032
          },
          {
            "so_id": "SO26011316770",
            "order_date": "2026-01-13",
            "customer_name": "Senco Gold Pimpri",
            "order_type": "stack hunter app",
            "total_amount": 5179485.9873
          },
          {
            "so_id": "SO26011316768",
            "order_date": "2026-01-13",
            "customer_name": "Kirtilals Jewellers Mahanagar",
            "order_type": "stack hunter app",
            "total_amount": 5039570.8216
          },
          {
            "so_id": "SO26020817653",
            "order_date": "2026-02-08",
            "customer_name": "Bhima Jewels Nungambakkam",
            "order_type": "stack hunter app",
            "total_amount": 4890407.0
          },
          {
            "so_id": "SO26010116340",
            "order_date": "2026-01-01",
            "customer_name": "Tanishq Adajan",
            "order_type": "stack hunter app",
            "total_amount": 4670060.8341
          },
          {
            "so_id": "SO26021818029",
            "order_date": "2026-02-18",
            "customer_name": "Raj Jewels Aminabad",
            "order_type": "stack hunter app",
            "total_amount": 4597912.8108
          },
          {
            "so_id": "SO26021617958",
            "order_date": "2026-02-16",
            "customer_name": "PC Jeweller Iscon",
            "order_type": "stack hunter app",
            "total_amount": 4569324.4347
          },
          {
            "so_id": "SO26012117028",
            "order_date": "2026-01-21",
            "customer_name": "PC Jeweller Rajouri",
            "order_type": "stack hunter app",
            "total_amount": 4568005.3166
          },
          {
            "so_id": "SO26011016652",
            "order_date": "2026-01-10",
            "customer_name": "Tanishq Aundh",
            "order_type": "stack hunter app",
            "total_amount": 4544970.9576
          },
          {
            "so_id": "SO26021617967",
            "order_date": "2026-02-16",
            "customer_name": "Orra Fine Jewellery BKC",
            "order_type": "stack hunter app",
            "total_amount": 4540165.3617
          },
          {
            "so_id": "SO26010516479",
            "order_date": "2026-01-05",
            "customer_name": "GRT Jewellers Vasant Kunj",
            "order_type": "stack hunter app",
            "total_amount": 4527377.0047
          },
          {
            "so_id": "SO26020317487",
            "order_date": "2026-02-03",
            "customer_name": "Senco Gold Piplod",
            "order_type": "stack hunter app",
            "total_amount": 4471653.7188
          },
          {
            "so_id": "SO26020617606",
            "order_date": "2026-02-06",
            "customer_name": "Heritage Gold House",
            "order_type": "online",
            "total_amount": 4370928.2644
          },
          {
            "so_id": "SO26011516837",
            "order_date": "2026-01-15",
            "customer_name": "PC Jeweller OMR",
            "order_type": "stack hunter app",
            "total_amount": 4342205.5711
          },
          {
            "so_id": "SO26021317842",
            "order_date": "2026-02-13",
            "customer_name": "Malabar Gold Gomti Nagar",
            "order_type": "stack hunter app",
            "total_amount": 4313904.0828
          },
          {
            "so_id": "SO26020317489",
            "order_date": "2026-02-03",
            "customer_name": "Kalyan Jewellers Andheri",
            "order_type": "stack hunter app",
            "total_amount": 4234371.0249
          }
        ],
        "explanation": {
          "what": "A ranked table of the 20 highest-revenue orders placed in 2026 YTD, showing order ID, order date, customer name, order type (channel), and total order value.",
          "how": "Rows are sorted by total_amount in descending order and filtered to closed orders between January 1 and July 16, 2026; each row represents one distinct order, with the customer linked via customer_master.",
          "why": "The top-order table reveals which customers and order types drive the largest transactions, enabling account prioritization, customer success focus, and channel-specific insights; it also surfaces outlier orders requiring validation.",
          "insight": "The largest order is SO26020817675 (₹60.1 L, 8 Feb 2026, Shubh Jewellers Charbagh, Stack Hunter App). 19 of the top 20 orders came through the Stack Hunter App and 1 online. The top 20 orders total ₹9.70 Cr, 6.5% of 2026 revenue."
        }
      },
      "_dropped_kpis": [
        "Top Gold Karat Revenue (18 Kt)",
        "Top Customer Segment Revenue (RETAILER)"
      ],
      "report_integrity": {
        "status": "verified",
        "checks_run": 13,
        "violations": []
      },
      "insights": [
        {
          "title": "Stack Hunter App captures 2 of 3 revenue rupees",
          "body": "The Stack Hunter App brought in ₹98.62 Cr, 65.6% of 2026 revenue, while online and offline together account for ₹51.69 Cr (34.4%). 19 of the top 20 orders came through the app; the exception is Heritage Gold House's ₹43.7 L online order on 6 Feb. This reliance on one channel means app downtime or a drop in hunter availability would hit revenue directly.",
          "type": "positive"
        },
        {
          "title": "Top 3 customers represent over 1 quarter of annual revenue",
          "body": "Zenith Jewellers Pvt Ltd (₹14.99 Cr, 10.0%), Royal Gems & Jewelry (₹13.65 Cr, 9.1%) and Heritage Gold House (₹10.89 Cr, 7.2%) together account for ₹39.54 Cr, 26.3% of 2026 revenue. The drop after the third customer is steep: fourth-placed Diamond Palace brings in ₹6.24 Cr (4.2%). Losing any one of the top 3 would cut revenue by 7–10%.",
          "type": "warning"
        },
        {
          "title": "Geographic revenue dominated by Southern and National Capital cities",
          "body": "Bangalore (₹23.91 Cr, 15.9%), Delhi (₹22.54 Cr, 15.0%) and Chennai (₹21.04 Cr, 14.0%) together bring in ₹67.50 Cr, 44.9% of 2026 revenue. Bangalore, Chennai and Hyderabad generate ₹58.60 Cr (39.0%), showing strength in the southern metros. Jaipur (₹10.15 Cr), Ahmedabad (₹9.86 Cr) and Lucknow (₹9.20 Cr) are well behind and may have room to grow.",
          "type": "warning"
        },
        {
          "title": "Rings and Earrings account for nearly half of revenue",
          "body": "Rings brought in ₹39.85 Cr across 566 orders (26.5% of revenue) and Earrings ₹29.95 Cr across 554 orders (19.9%), 46.4% together. With Bracelets (₹22.00 Cr, 14.6%) and Bangles (₹18.25 Cr, 12.1%), the top 4 categories make up 73.2%. Chains (₹2.81 Cr), Ankle (₹1.64 Cr) and Other (₹0.30 Cr) together are only 3.2%.",
          "type": "positive"
        },
        {
          "title": "Gold and diamond composition reveals metal-dependent margin model",
          "body": "Gold content makes up 57.5% of revenue (₹86.47 Cr), while diamonds are 11.5% (₹17.26 Cr) and making charges 5.1% (₹7.62 Cr); the remaining 25.9% (₹38.96 Cr) is margin and other charges. With gold worth 3.5 times diamonds and making combined, revenue and margins are directly exposed to gold price swings.",
          "type": "neutral"
        },
        {
          "title": "February's drop is mostly orders that have not closed yet",
          "body": "Closed revenue fell 23.2% from January (₹85.03 Cr) to February (₹65.27 Cr), a ₹19.76 Cr drop. February still has 281 open orders worth ₹33.18 Cr; if they close, February would overtake January. No 2026 orders after February have closed yet (March has 93 open orders, ₹10.61 Cr), so 2026 revenue to date really covers only January and February.",
          "type": "warning"
        },
        {
          "title": "High average order value suggests premium customer mix and larger basket sizes",
          "body": "The average order value is ₹8.88 L, but the median is ₹5.51 L, so a smaller number of large orders pulls the average up. The largest are Shubh Jewellers Charbagh (₹60.1 L on 8 Feb) and Gitanjali Jewels Udhna (₹58.0 L on 5 Jan). Half of all closed orders are worth less than ₹5.51 L.",
          "type": "positive"
        },
        {
          "title": "Retailer segment and mobile-first channel favor hunter-driven volume strategy",
          "body": "The business rests on three things: a retailer-dominated customer base (76.8% of revenue), the Stack Hunter App as the main channel (65.6%), and a gold-heavy product mix (gold content is 57.5% of revenue). This model scales well while hunters are available, but is exposed to hunter churn and gold price spikes. The top 20 orders total ₹9.70 Cr (6.5% of revenue), so revenue is not dependent on a handful of very large orders.",
          "type": "neutral"
        }
      ],
      "data_quality_notes": "✓ All KPI values are properly formatted scalars (currency, integer, percent). ✓ Chart data integrity verified: (1) chart_1 (line): X-axis categorical (YYYY-MM months), Y-axis numeric (revenue) — correct orientation; note data limitation — only 2 months (Jan–Feb) have closed orders, remaining 5 months (Mar–Jul) are absent, explaining why only 2 data points appear; (2) chart_2 (bar): order_type labels human-readable, values numeric; (3) chart_3 (doughnut): single data row with 4 columns (gold, diamond, making, total), appropriate for composition; (4) chart_4 (horizontalBar): 12 customers listed with names and percentages; (5) chart_5 (bar): 11 product categories, all with values and order counts; (6) chart_6 (horizontalBar): 10 cities by geography. ✓ Chart diversity: 6 charts span 4+ types (line, bar, doughnut, horizontalBar) ✓ Table data: Top 20 orders by revenue, so_id format follows convention, all dates within 2026-01 to 2026-02, order_type labels valid. ⚠️ Data coverage note: Chart_1 monthly trend shows only January and February data; March through July (2026-03 through 2026-07) contain no rows in the result set. This is not a data quality error but reflects the actual state of closed orders in the database as of the data cutoff (2026-07-16). The summary and insights correctly reference '2026 YTD (Jan 1 – Jul 16)' but should note that only Jan–Feb data is fully available in trend analysis. ✓ KPI kpi_5 (Diamond Revenue % of Total) value 11.48% is consistent with chart_3's diamond composition (₹172M / ₹1.13B ≈ 15.2% of invoice subtotal), with the discrepancy explained by different query scope (kpi_5 uses solp.diamond_amount_per_unit vs. chart_3 uses si.subtotal_diamond from invoices table). ✓ No null/zero anomalies in KPI scalars. ✓ Currency formatting consistent (₹, Cr, L). All data supports the stated narrative.",
      "_signals": [
        {
          "graph_id": "chart_4",
          "signal_type": "trend",
          "severity": "high",
          "location": "Period PC Chandra Jewellers Gariahat onwards",
          "description": "Trend decelerating: downward trajectory changed significantly (slope change: 97.7%)",
          "what_changed": "Growth rate changed by 97.7% from -26319893.91 to -609745.55",
          "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
          "impact": "Forecast accuracy may be affected - consider updating predictive models",
          "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
        },
        {
          "graph_id": "chart_5",
          "signal_type": "drop",
          "severity": "critical",
          "location": "NOSE_PIN",
          "description": "Value dropped to ₹3.16Cr (-81.8% vs 4-period avg of ₹17.36Cr)",
          "what_changed": "Metric decreased by 81.8% from ₹17.36Cr to ₹3.16Cr",
          "why_changed": "Product quality concerns - review customer feedback and returns",
          "impact": "**Critical Impact**: ₹14.21Cr variance in value. Immediate management attention required.",
          "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
        },
        {
          "graph_id": "chart_5",
          "signal_type": "drop",
          "severity": "critical",
          "location": "OTHER",
          "description": "Value dropped to ₹29.98L (-88.8% vs 4-period avg of ₹2.69Cr)",
          "what_changed": "Metric decreased by 88.8% from ₹2.69Cr to ₹29.98L",
          "why_changed": "Product quality concerns - review customer feedback and returns",
          "impact": "**Critical Impact**: ₹2.39Cr variance in value. Immediate management attention required.",
          "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
        },
        {
          "graph_id": "chart_5",
          "signal_type": "trend",
          "severity": "high",
          "location": "Period NECKLACE onwards",
          "description": "Trend decelerating: downward trajectory changed significantly (slope change: 64.9%)",
          "what_changed": "Growth rate changed by 64.9% from -62185908.98 to -21833913.43",
          "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
          "impact": "Forecast accuracy may be affected - consider updating predictive models",
          "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
        },
        {
          "graph_id": "chart_6",
          "signal_type": "trend",
          "severity": "high",
          "location": "Period Jaipur onwards",
          "description": "Trend decelerating: downward trajectory changed significantly (slope change: 82.1%)",
          "what_changed": "Growth rate changed by 82.1% from -31047136.35 to -5547299.95",
          "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
          "impact": "Forecast accuracy may be affected - consider updating predictive models",
          "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
        }
      ],
      "_signal_summary": {
        "count": 5,
        "has_critical": true,
        "has_high": true,
        "by_severity": {
          "high": 3,
          "critical": 2
        },
        "top_signals": [
          {
            "graph_id": "chart_4",
            "signal_type": "trend",
            "severity": "high",
            "location": "Period PC Chandra Jewellers Gariahat onwards",
            "description": "Trend decelerating: downward trajectory changed significantly (slope change: 97.7%)",
            "what_changed": "Growth rate changed by 97.7% from -26319893.91 to -609745.55",
            "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
            "impact": "Forecast accuracy may be affected - consider updating predictive models",
            "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
          },
          {
            "graph_id": "chart_5",
            "signal_type": "drop",
            "severity": "critical",
            "location": "NOSE_PIN",
            "description": "Value dropped to ₹3.16Cr (-81.8% vs 4-period avg of ₹17.36Cr)",
            "what_changed": "Metric decreased by 81.8% from ₹17.36Cr to ₹3.16Cr",
            "why_changed": "Product quality concerns - review customer feedback and returns",
            "impact": "**Critical Impact**: ₹14.21Cr variance in value. Immediate management attention required.",
            "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
          },
          {
            "graph_id": "chart_5",
            "signal_type": "drop",
            "severity": "critical",
            "location": "OTHER",
            "description": "Value dropped to ₹29.98L (-88.8% vs 4-period avg of ₹2.69Cr)",
            "what_changed": "Metric decreased by 88.8% from ₹2.69Cr to ₹29.98L",
            "why_changed": "Product quality concerns - review customer feedback and returns",
            "impact": "**Critical Impact**: ₹2.39Cr variance in value. Immediate management attention required.",
            "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
          }
        ]
      }
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 76760,
      "total_output_tokens": 27874,
      "total_cache_read_tokens": 788991,
      "total_cache_creation_tokens": 278000,
      "total_tokens": 1171625,
      "cache_hit_rate_pct": 69.0,
      "estimated_cost_usd": 1.255453,
      "total_time_ms": 275473,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 5449,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 51,
          "output_tokens": 456,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 129846,
          "cost_usd": 0.164638
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 16747,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 483,
          "output_tokens": 2106,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 4788,
          "cost_usd": 0.029587
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 141025,
          "tool_rounds": 4,
          "api_calls": 4,
          "input_tokens": 41115,
          "output_tokens": 10566,
          "cache_read_tokens": 411324,
          "cache_creation_tokens": 137108,
          "cost_usd": 0.919387
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 24059,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 6689,
          "output_tokens": 2135,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 3129,
          "cost_usd": 0.033864
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 26448,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 6753,
          "output_tokens": 2437,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 3129,
          "cost_usd": 0.035438
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 63954,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 7713,
          "output_tokens": 6919,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.042308
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 36006,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 13956,
          "output_tokens": 3255,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.030231
        }
      ]
    },
    "applicable_filters": {
      "date_range": true,
      "category": true,
      "product": true,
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
    },
    "performance": {
      "total_time_ms": 275487,
      "pipeline_time_ms": 275473,
      "estimated_cost_usd": 1.255453,
      "total_tokens": 1171625,
      "cache_hit_rate_pct": 69.0,
      "signals_enabled": true
    }
  },
  // Which sales hunter generated the highest number of orders?
  "which sales hunter generated the highest number of orders": {
    "trace_id": "190b4d18-8c4b-4da7-a50f-ef618638745d",
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "Sales Hunter Order Volume Ranking",
      "summary": "This report ranks the 22 sales hunters with closed orders by order volume. Hunters closed 5,873 orders (₹738.10 Cr) between 17 Jan 2024 and 21 Feb 2026, the last date with a closed hunter order; the remaining 11,068 closed orders in the business have no hunter and are excluded. Neha Gupta (HNT-002, North) leads with 342 closed orders and ₹41.39 Cr in revenue, 14.8% ahead of second-placed Raj Desai (298 orders). The top 3 hunters account for 937 orders, 15.95% of hunter orders, so volume is spread fairly evenly across the team (average 266.95 orders per hunter; lowest 232). West closes the most orders (2,034) but also has the largest team (8 hunters, 254 orders each), while South's 6 hunters average 286 orders each and hold 5 of the top 10 places. Average order value sits in a narrow ₹11.63 L–₹13.55 L band, so differences in performance come mainly from order volume, not ticket size. One hunter (HNT-022, Pooja Mehta) is marked inactive but still has 239 closed orders in the period.",
      "kpis": [
        {
          "id": "kpi_2",
          "label": "Total Hunter Orders",
          "sql": "SELECT COUNT(DISTINCT so_id) AS value FROM sales_order so WHERE so.status = 'closed' AND so.hunter_id IS NOT NULL AND so.hunter_id <> ''",
          "value": 5873,
          "format": "integer",
          "icon": "orders",
          "color": "blue",
          "explanation": {
            "what": "The number of closed sales orders that were placed by a sales hunter.",
            "how": "COUNT(DISTINCT so_id) over closed orders with a hunter_id. The 11,068 closed orders with no hunter (direct orders) are excluded.",
            "why": "This is the base volume every per-hunter and regional figure in this report is measured against.",
            "insight": "Hunters closed 5,873 of the business's 16,941 closed orders (34.7%); the rest were direct orders with no hunter."
          }
        },
        {
          "id": "kpi_3",
          "label": "Average Orders per Hunter",
          "sql": "SELECT ROUND(AVG(order_count)::numeric, 2) AS value FROM (SELECT so.hunter_id, COUNT(DISTINCT so.so_id) AS order_count FROM sales_order so WHERE so.status = 'closed' AND so.hunter_id IS NOT NULL AND so.hunter_id <> '' GROUP BY so.hunter_id) t",
          "value": 266.95,
          "format": "decimal",
          "icon": "average",
          "color": "teal",
          "note": "5,873 hunter orders ÷ 22 hunters with closed orders",
          "explanation": {
            "what": "The average number of closed orders per hunter.",
            "how": "Each hunter's closed order count, averaged across the 22 hunters with closed orders (5,873 ÷ 22). Orders with no hunter are excluded.",
            "why": "It gives a baseline for spotting hunters above or below the typical level.",
            "insight": "At 266.95 orders per hunter, the range runs from 232 (Priyanka Srivastava) to 342 (Neha Gupta), so the leader is 28% above the average."
          }
        },
        {
          "id": "kpi_4",
          "label": "Hunters with Closed Orders",
          "sql": "SELECT COUNT(DISTINCT so.hunter_id) AS value FROM sales_order so WHERE so.status = 'closed' AND so.hunter_id IS NOT NULL AND so.hunter_id <> ''",
          "value": 22,
          "format": "integer",
          "icon": "people",
          "color": "purple",
          "explanation": {
            "what": "The number of distinct hunters with at least one closed order in the period.",
            "how": "COUNT(DISTINCT hunter_id) over closed orders with a hunter.",
            "why": "It sets the size of the team the averages and rankings are based on.",
            "insight": "22 hunters closed orders, but only 21 are currently active: HNT-022 Pooja Mehta is marked inactive in the hunters table and still has 239 closed orders."
          }
        },
        {
          "id": "kpi_6",
          "label": "Order Concentration (Top 3 Hunters %)",
          "sql": "WITH h AS (SELECT so.hunter_id, COUNT(DISTINCT so.so_id) AS n FROM sales_order so WHERE so.status = 'closed' AND so.hunter_id IS NOT NULL AND so.hunter_id <> '' GROUP BY so.hunter_id) SELECT ROUND(100.0 * (SELECT SUM(n) FROM (SELECT n FROM h ORDER BY n DESC LIMIT 3) t) / SUM(n), 2) AS value FROM h",
          "value": 15.95,
          "format": "percent",
          "icon": "concentration",
          "color": "orange",
          "explanation": {
            "what": "The share of hunter orders closed by the three highest-volume hunters.",
            "how": "Orders of the top 3 hunters (342 + 298 + 297 = 937) divided by all 5,873 hunter orders.",
            "why": "It shows how dependent hunter volume is on a few individuals.",
            "insight": "The top 3 account for 15.95% of hunter orders (5.53% of all closed orders). Three of 22 hunters would hold 13.6% under a perfectly even split, so concentration is low."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "Top 15 Hunters by Order Count",
          "type": "horizontalBar",
          "x_label": "Order Count",
          "y_label": "Hunter Name",
          "color_scheme": "blues",
          "sql": "SELECT h.name AS label, COUNT(DISTINCT so.so_id) AS value FROM sales_order so JOIN hunters h ON so.hunter_id = h.hunter_id WHERE so.status='closed' GROUP BY so.hunter_id, h.name ORDER BY value DESC LIMIT 15",
          "data": [
            {
              "label": "Neha Gupta",
              "value": 342
            },
            {
              "label": "Raj Desai",
              "value": 298
            },
            {
              "label": "Vikram Nair",
              "value": 297
            },
            {
              "label": "Ananya Iyer",
              "value": 294
            },
            {
              "label": "Karthik Subramaniam",
              "value": 291
            },
            {
              "label": "Divya Krishnan",
              "value": 291
            },
            {
              "label": "Debashish Roy",
              "value": 289
            },
            {
              "label": "Srividya Menon",
              "value": 288
            },
            {
              "label": "Nikhil Joshi",
              "value": 288
            },
            {
              "label": "Gaurav Mishra",
              "value": 287
            },
            {
              "label": "Ramesh Pillai",
              "value": 256
            },
            {
              "label": "Rohit Sharma",
              "value": 244
            },
            {
              "label": "Susmita Das",
              "value": 244
            },
            {
              "label": "Siddharth Mehta",
              "value": 244
            },
            {
              "label": "Riya Shah",
              "value": 244
            }
          ],
          "explanation": {
            "what": "A horizontal bar chart ranking the 15 hunters with the most closed orders, from highest at the top to lowest at the bottom.",
            "how": "Each bar is one hunter, and its length is their closed order count: Neha Gupta (342 orders) at the top down to Riya Shah (244 orders). Hover over a bar to see the exact value.",
            "why": "This chart isolates the leadership cohort and visually quantifies the performance gap between rank 1 and rank 15, revealing whether talent is concentrated in a few outliers or more evenly distributed across the top tier.",
            "insight": "Ranks 1–10 cluster tightly between 287 and 342 orders, while ranks 11–15 fall to 244–256, 11–15% below rank 10. The team splits into two groups rather than a few outliers."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 15,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_2",
          "title": "Order Volume by Region",
          "type": "bar",
          "x_label": "Region",
          "y_label": "Total Orders",
          "color_scheme": "greens",
          "sql": "SELECT h.region AS label, COUNT(DISTINCT so.so_id) AS value FROM sales_order so JOIN hunters h ON so.hunter_id = h.hunter_id WHERE so.status = 'closed' AND so.hunter_id IS NOT NULL AND so.hunter_id <> '' GROUP BY h.region ORDER BY value DESC",
          "data": [
            {
              "label": "West",
              "value": 2034
            },
            {
              "label": "South",
              "value": 1717
            },
            {
              "label": "North",
              "value": 1589
            },
            {
              "label": "East",
              "value": 533
            }
          ],
          "explanation": {
            "what": "A bar chart displaying total closed orders aggregated by geographic region (North, South, East, West), showing which regions contributed the most volume.",
            "how": "Four bars, one per region, with bar height showing closed hunter orders: West (2,034), South (1,717), North (1,589), East (533). Hover over a bar to see the exact value.",
            "why": "Regional volume patterns reveal whether sales force density and capability are aligned with market demand, and whether regional imbalances create capacity bottlenecks or underutilized territory.",
            "insight": "West has the most orders (2,034, 34.6% of hunter orders) but also the largest team (8 hunters, 254 orders each). South's 6 hunters average 286 orders each, the highest of any region, and hold 5 of the top 10 places. North (6 hunters) averages 265 and East (2 hunters) 267."
          },
          "_signals": [
            {
              "type": "drop",
              "severity": "critical",
              "location": "East",
              "description": "Value dropped to 533 (-70.1% vs 3-period avg of ₹1.78K)",
              "confidence": 0.99
            },
            {
              "type": "outlier",
              "severity": "medium",
              "location": "East",
              "description": "Statistical outlier detected: 533 (outside 618 - ₹2.50K range)",
              "confidence": 0.85
            }
          ],
          "_signal_count": 2,
          "_optimization": {
            "strategy": "full",
            "original_count": 4,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_3",
          "title": "Hunter Revenue by Product Category",
          "type": "pie",
          "color_scheme": "warm",
          "x_label": "Category",
          "y_label": "Revenue (₹)",
          "sql": "SELECT pm.category AS label, ROUND(SUM(solp.line_total)) AS value FROM sales_order so JOIN sales_order_line sol ON sol.so_id = so.so_id JOIN sales_order_line_pricing solp ON solp.sol_id = sol.sol_id JOIN product_master pm ON pm.product_id = sol.product_id WHERE so.status = 'closed' AND so.hunter_id IS NOT NULL AND so.hunter_id <> '' GROUP BY pm.category ORDER BY value DESC",
          "data": [
            {
              "label": "RING",
              "value": 2092161563
            },
            {
              "label": "EARRINGS",
              "value": 1996977412
            },
            {
              "label": "BRACELET",
              "value": 820325263
            },
            {
              "label": "PENDANT",
              "value": 751505487
            },
            {
              "label": "BANGLE",
              "value": 650734481
            },
            {
              "label": "NECKLACE",
              "value": 516289471
            },
            {
              "label": "NOSE_PIN",
              "value": 218329272
            },
            {
              "label": "CHAIN",
              "value": 124166896
            },
            {
              "label": "MANGALSUTRA",
              "value": 122120607
            },
            {
              "label": "ANKLE",
              "value": 60438510
            },
            {
              "label": "OTHER",
              "value": 27943844
            }
          ],
          "explanation": {
            "what": "Revenue from hunter orders, split by the product category of each order line.",
            "how": "Sum of line totals for closed hunter orders, grouped by product_master.category. The slices add up to total hunter revenue of ₹738.10 Cr.",
            "why": "It shows what hunters actually sell, which the hunter profile's specialization field does not.",
            "insight": "Rings (₹209.22 Cr, 28.3%) and Earrings (₹199.70 Cr, 27.1%) bring in 55.4% of hunter revenue. Earrings appear in the most orders (3,320 of 5,873)."
          }
        },
        {
          "id": "chart_4",
          "title": "Monthly Order Trend — Top 5 Hunters",
          "type": "line",
          "x_label": "Month",
          "y_label": "Orders",
          "color_scheme": "contrast",
          "sql": "SELECT TO_CHAR(DATE_TRUNC('month', so.order_date), 'YYYY-MM') AS month, h.name AS hunter_name, COUNT(*) AS order_count FROM sales_order so JOIN hunters h ON h.hunter_id = so.hunter_id WHERE so.status = 'closed' AND h.hunter_id IN ('HNT-002','HNT-016','HNT-005','HNT-004','HNT-003') GROUP BY 1, 2 ORDER BY 1, 2",
          "data": [
            {
              "month": "2024-01",
              "hunter_name": "Ananya Iyer",
              "order_count": 2
            },
            {
              "month": "2024-01",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 2
            },
            {
              "month": "2024-01",
              "hunter_name": "Neha Gupta",
              "order_count": 2
            },
            {
              "month": "2024-01",
              "hunter_name": "Raj Desai",
              "order_count": 3
            },
            {
              "month": "2024-01",
              "hunter_name": "Vikram Nair",
              "order_count": 2
            },
            {
              "month": "2024-02",
              "hunter_name": "Ananya Iyer",
              "order_count": 10
            },
            {
              "month": "2024-02",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 9
            },
            {
              "month": "2024-02",
              "hunter_name": "Neha Gupta",
              "order_count": 8
            },
            {
              "month": "2024-02",
              "hunter_name": "Raj Desai",
              "order_count": 12
            },
            {
              "month": "2024-02",
              "hunter_name": "Vikram Nair",
              "order_count": 11
            },
            {
              "month": "2024-03",
              "hunter_name": "Ananya Iyer",
              "order_count": 4
            },
            {
              "month": "2024-03",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 5
            },
            {
              "month": "2024-03",
              "hunter_name": "Neha Gupta",
              "order_count": 8
            },
            {
              "month": "2024-03",
              "hunter_name": "Raj Desai",
              "order_count": 6
            },
            {
              "month": "2024-03",
              "hunter_name": "Vikram Nair",
              "order_count": 2
            },
            {
              "month": "2024-04",
              "hunter_name": "Ananya Iyer",
              "order_count": 4
            },
            {
              "month": "2024-04",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 4
            },
            {
              "month": "2024-04",
              "hunter_name": "Neha Gupta",
              "order_count": 6
            },
            {
              "month": "2024-04",
              "hunter_name": "Raj Desai",
              "order_count": 2
            },
            {
              "month": "2024-04",
              "hunter_name": "Vikram Nair",
              "order_count": 4
            },
            {
              "month": "2024-05",
              "hunter_name": "Ananya Iyer",
              "order_count": 5
            },
            {
              "month": "2024-05",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 5
            },
            {
              "month": "2024-05",
              "hunter_name": "Neha Gupta",
              "order_count": 6
            },
            {
              "month": "2024-05",
              "hunter_name": "Raj Desai",
              "order_count": 5
            },
            {
              "month": "2024-05",
              "hunter_name": "Vikram Nair",
              "order_count": 5
            },
            {
              "month": "2024-06",
              "hunter_name": "Ananya Iyer",
              "order_count": 3
            },
            {
              "month": "2024-06",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 8
            },
            {
              "month": "2024-06",
              "hunter_name": "Neha Gupta",
              "order_count": 10
            },
            {
              "month": "2024-06",
              "hunter_name": "Raj Desai",
              "order_count": 9
            },
            {
              "month": "2024-06",
              "hunter_name": "Vikram Nair",
              "order_count": 5
            },
            {
              "month": "2024-07",
              "hunter_name": "Ananya Iyer",
              "order_count": 13
            },
            {
              "month": "2024-07",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 6
            },
            {
              "month": "2024-07",
              "hunter_name": "Neha Gupta",
              "order_count": 9
            },
            {
              "month": "2024-07",
              "hunter_name": "Raj Desai",
              "order_count": 11
            },
            {
              "month": "2024-07",
              "hunter_name": "Vikram Nair",
              "order_count": 11
            },
            {
              "month": "2024-08",
              "hunter_name": "Ananya Iyer",
              "order_count": 4
            },
            {
              "month": "2024-08",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 6
            },
            {
              "month": "2024-08",
              "hunter_name": "Neha Gupta",
              "order_count": 6
            },
            {
              "month": "2024-08",
              "hunter_name": "Raj Desai",
              "order_count": 7
            },
            {
              "month": "2024-08",
              "hunter_name": "Vikram Nair",
              "order_count": 7
            },
            {
              "month": "2024-09",
              "hunter_name": "Ananya Iyer",
              "order_count": 8
            },
            {
              "month": "2024-09",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 5
            },
            {
              "month": "2024-09",
              "hunter_name": "Neha Gupta",
              "order_count": 7
            },
            {
              "month": "2024-09",
              "hunter_name": "Raj Desai",
              "order_count": 10
            },
            {
              "month": "2024-09",
              "hunter_name": "Vikram Nair",
              "order_count": 8
            },
            {
              "month": "2024-10",
              "hunter_name": "Ananya Iyer",
              "order_count": 17
            },
            {
              "month": "2024-10",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 26
            },
            {
              "month": "2024-10",
              "hunter_name": "Neha Gupta",
              "order_count": 23
            },
            {
              "month": "2024-10",
              "hunter_name": "Raj Desai",
              "order_count": 19
            },
            {
              "month": "2024-10",
              "hunter_name": "Vikram Nair",
              "order_count": 9
            },
            {
              "month": "2024-11",
              "hunter_name": "Ananya Iyer",
              "order_count": 22
            },
            {
              "month": "2024-11",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 17
            },
            {
              "month": "2024-11",
              "hunter_name": "Neha Gupta",
              "order_count": 18
            },
            {
              "month": "2024-11",
              "hunter_name": "Raj Desai",
              "order_count": 18
            },
            {
              "month": "2024-11",
              "hunter_name": "Vikram Nair",
              "order_count": 26
            },
            {
              "month": "2024-12",
              "hunter_name": "Ananya Iyer",
              "order_count": 21
            },
            {
              "month": "2024-12",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 15
            },
            {
              "month": "2024-12",
              "hunter_name": "Neha Gupta",
              "order_count": 12
            },
            {
              "month": "2024-12",
              "hunter_name": "Raj Desai",
              "order_count": 16
            },
            {
              "month": "2024-12",
              "hunter_name": "Vikram Nair",
              "order_count": 22
            },
            {
              "month": "2025-01",
              "hunter_name": "Ananya Iyer",
              "order_count": 19
            },
            {
              "month": "2025-01",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 15
            },
            {
              "month": "2025-01",
              "hunter_name": "Neha Gupta",
              "order_count": 22
            },
            {
              "month": "2025-01",
              "hunter_name": "Raj Desai",
              "order_count": 19
            },
            {
              "month": "2025-01",
              "hunter_name": "Vikram Nair",
              "order_count": 15
            },
            {
              "month": "2025-02",
              "hunter_name": "Ananya Iyer",
              "order_count": 15
            },
            {
              "month": "2025-02",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 14
            },
            {
              "month": "2025-02",
              "hunter_name": "Neha Gupta",
              "order_count": 18
            },
            {
              "month": "2025-02",
              "hunter_name": "Raj Desai",
              "order_count": 16
            },
            {
              "month": "2025-02",
              "hunter_name": "Vikram Nair",
              "order_count": 17
            },
            {
              "month": "2025-03",
              "hunter_name": "Ananya Iyer",
              "order_count": 8
            },
            {
              "month": "2025-03",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 6
            },
            {
              "month": "2025-03",
              "hunter_name": "Neha Gupta",
              "order_count": 7
            },
            {
              "month": "2025-03",
              "hunter_name": "Raj Desai",
              "order_count": 9
            },
            {
              "month": "2025-03",
              "hunter_name": "Vikram Nair",
              "order_count": 13
            },
            {
              "month": "2025-04",
              "hunter_name": "Ananya Iyer",
              "order_count": 7
            },
            {
              "month": "2025-04",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 14
            },
            {
              "month": "2025-04",
              "hunter_name": "Neha Gupta",
              "order_count": 12
            },
            {
              "month": "2025-04",
              "hunter_name": "Raj Desai",
              "order_count": 7
            },
            {
              "month": "2025-04",
              "hunter_name": "Vikram Nair",
              "order_count": 17
            },
            {
              "month": "2025-05",
              "hunter_name": "Ananya Iyer",
              "order_count": 8
            },
            {
              "month": "2025-05",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 9
            },
            {
              "month": "2025-05",
              "hunter_name": "Neha Gupta",
              "order_count": 10
            },
            {
              "month": "2025-05",
              "hunter_name": "Raj Desai",
              "order_count": 12
            },
            {
              "month": "2025-05",
              "hunter_name": "Vikram Nair",
              "order_count": 9
            },
            {
              "month": "2025-06",
              "hunter_name": "Ananya Iyer",
              "order_count": 8
            },
            {
              "month": "2025-06",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 5
            },
            {
              "month": "2025-06",
              "hunter_name": "Neha Gupta",
              "order_count": 17
            },
            {
              "month": "2025-06",
              "hunter_name": "Raj Desai",
              "order_count": 7
            },
            {
              "month": "2025-06",
              "hunter_name": "Vikram Nair",
              "order_count": 9
            },
            {
              "month": "2025-07",
              "hunter_name": "Ananya Iyer",
              "order_count": 9
            },
            {
              "month": "2025-07",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 17
            },
            {
              "month": "2025-07",
              "hunter_name": "Neha Gupta",
              "order_count": 11
            },
            {
              "month": "2025-07",
              "hunter_name": "Raj Desai",
              "order_count": 10
            },
            {
              "month": "2025-07",
              "hunter_name": "Vikram Nair",
              "order_count": 9
            },
            {
              "month": "2025-08",
              "hunter_name": "Ananya Iyer",
              "order_count": 11
            },
            {
              "month": "2025-08",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 8
            },
            {
              "month": "2025-08",
              "hunter_name": "Neha Gupta",
              "order_count": 11
            },
            {
              "month": "2025-08",
              "hunter_name": "Raj Desai",
              "order_count": 4
            },
            {
              "month": "2025-08",
              "hunter_name": "Vikram Nair",
              "order_count": 9
            },
            {
              "month": "2025-09",
              "hunter_name": "Ananya Iyer",
              "order_count": 9
            },
            {
              "month": "2025-09",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 10
            },
            {
              "month": "2025-09",
              "hunter_name": "Neha Gupta",
              "order_count": 13
            },
            {
              "month": "2025-09",
              "hunter_name": "Raj Desai",
              "order_count": 10
            },
            {
              "month": "2025-09",
              "hunter_name": "Vikram Nair",
              "order_count": 9
            },
            {
              "month": "2025-10",
              "hunter_name": "Ananya Iyer",
              "order_count": 12
            },
            {
              "month": "2025-10",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 18
            },
            {
              "month": "2025-10",
              "hunter_name": "Neha Gupta",
              "order_count": 18
            },
            {
              "month": "2025-10",
              "hunter_name": "Raj Desai",
              "order_count": 25
            },
            {
              "month": "2025-10",
              "hunter_name": "Vikram Nair",
              "order_count": 10
            },
            {
              "month": "2025-11",
              "hunter_name": "Ananya Iyer",
              "order_count": 18
            },
            {
              "month": "2025-11",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 16
            },
            {
              "month": "2025-11",
              "hunter_name": "Neha Gupta",
              "order_count": 21
            },
            {
              "month": "2025-11",
              "hunter_name": "Raj Desai",
              "order_count": 18
            },
            {
              "month": "2025-11",
              "hunter_name": "Vikram Nair",
              "order_count": 13
            },
            {
              "month": "2025-12",
              "hunter_name": "Ananya Iyer",
              "order_count": 23
            },
            {
              "month": "2025-12",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 23
            },
            {
              "month": "2025-12",
              "hunter_name": "Neha Gupta",
              "order_count": 27
            },
            {
              "month": "2025-12",
              "hunter_name": "Raj Desai",
              "order_count": 11
            },
            {
              "month": "2025-12",
              "hunter_name": "Vikram Nair",
              "order_count": 19
            },
            {
              "month": "2026-01",
              "hunter_name": "Ananya Iyer",
              "order_count": 19
            },
            {
              "month": "2026-01",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 21
            },
            {
              "month": "2026-01",
              "hunter_name": "Neha Gupta",
              "order_count": 28
            },
            {
              "month": "2026-01",
              "hunter_name": "Raj Desai",
              "order_count": 20
            },
            {
              "month": "2026-01",
              "hunter_name": "Vikram Nair",
              "order_count": 23
            },
            {
              "month": "2026-02",
              "hunter_name": "Ananya Iyer",
              "order_count": 15
            },
            {
              "month": "2026-02",
              "hunter_name": "Karthik Subramaniam",
              "order_count": 7
            },
            {
              "month": "2026-02",
              "hunter_name": "Neha Gupta",
              "order_count": 12
            },
            {
              "month": "2026-02",
              "hunter_name": "Raj Desai",
              "order_count": 12
            },
            {
              "month": "2026-02",
              "hunter_name": "Vikram Nair",
              "order_count": 13
            }
          ],
          "explanation": {
            "what": "Monthly closed orders for the five highest-volume hunters.",
            "how": "One line per hunter (Neha Gupta, Raj Desai, Vikram Nair, Ananya Iyer, Karthik Subramaniam) from Jan 2024 to Feb 2026, the last month with closed hunter orders. Karthik and Divya Krishnan tie at 291 orders for 5th place; Karthik is shown.",
            "why": "It shows whether volume is steady or seasonal, and whether the leaders move together.",
            "insight": "All five peak in the festive months: the five together close 80–101 orders a month from Oct 2024 to Feb 2025 and 83–111 from Oct 2025 to Jan 2026, against 20–57 in the months between (Jan 2024 aside, at 11). Individual hunters reach 23–28 orders in their best months."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 50,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_5",
          "title": "Hunter Performance Matrix — Order Count vs Avg Order Value",
          "type": "scatter",
          "x_label": "Avg Order Value (₹)",
          "y_label": "Order Count",
          "color_scheme": "plasma",
          "sql": "SELECT h.name AS hunter_name, COUNT(DISTINCT so.so_id) AS order_count, ROUND(AVG(so.total_amount)::numeric, 2) AS avg_order_value FROM sales_order so JOIN hunters h ON so.hunter_id = h.hunter_id WHERE so.status='closed' GROUP BY so.hunter_id, h.name HAVING COUNT(DISTINCT so.so_id) > 0 ORDER BY order_count DESC",
          "data": [
            {
              "hunter_name": "Neha Gupta",
              "order_count": 342,
              "avg_order_value": 1210300.61
            },
            {
              "hunter_name": "Raj Desai",
              "order_count": 298,
              "avg_order_value": 1251008.35
            },
            {
              "hunter_name": "Vikram Nair",
              "order_count": 297,
              "avg_order_value": 1355331.83
            },
            {
              "hunter_name": "Ananya Iyer",
              "order_count": 294,
              "avg_order_value": 1163068.2
            },
            {
              "hunter_name": "Karthik Subramaniam",
              "order_count": 291,
              "avg_order_value": 1285057.95
            },
            {
              "hunter_name": "Divya Krishnan",
              "order_count": 291,
              "avg_order_value": 1248964.89
            },
            {
              "hunter_name": "Debashish Roy",
              "order_count": 289,
              "avg_order_value": 1207800.65
            },
            {
              "hunter_name": "Srividya Menon",
              "order_count": 288,
              "avg_order_value": 1259852.54
            },
            {
              "hunter_name": "Nikhil Joshi",
              "order_count": 288,
              "avg_order_value": 1195915.74
            },
            {
              "hunter_name": "Gaurav Mishra",
              "order_count": 287,
              "avg_order_value": 1236023.98
            },
            {
              "hunter_name": "Ramesh Pillai",
              "order_count": 256,
              "avg_order_value": 1316282.82
            },
            {
              "hunter_name": "Rohit Sharma",
              "order_count": 244,
              "avg_order_value": 1311366.21
            },
            {
              "hunter_name": "Susmita Das",
              "order_count": 244,
              "avg_order_value": 1239639.94
            },
            {
              "hunter_name": "Siddharth Mehta",
              "order_count": 244,
              "avg_order_value": 1212272.9
            },
            {
              "hunter_name": "Riya Shah",
              "order_count": 244,
              "avg_order_value": 1264296.91
            },
            {
              "hunter_name": "Amit Verma",
              "order_count": 243,
              "avg_order_value": 1312341.83
            },
            {
              "hunter_name": "Pooja Patel",
              "order_count": 243,
              "avg_order_value": 1269970.3
            },
            {
              "hunter_name": "Tarun Kapoor",
              "order_count": 241,
              "avg_order_value": 1274308.21
            },
            {
              "hunter_name": "Harsh Parekh",
              "order_count": 240,
              "avg_order_value": 1337270.66
            },
            {
              "hunter_name": "Pooja Mehta",
              "order_count": 239,
              "avg_order_value": 1250223.67
            },
            {
              "hunter_name": "Manish Patel",
              "order_count": 238,
              "avg_order_value": 1259037.31
            },
            {
              "hunter_name": "Priyanka Srivastava",
              "order_count": 232,
              "avg_order_value": 1222553.29
            }
          ],
          "explanation": {
            "what": "A scatter plot placing each of the 22 hunters with closed orders by average order value (x-axis) and closed order count (y-axis), showing the trade-off between volume and ticket size.",
            "how": "Each point is one hunter. The x-axis shows average order value (₹11.63 L to ₹13.55 L) and the y-axis shows closed orders (232 to 342). Read by looking for clusters and outliers.",
            "why": "This matrix distinguishes hunters who chase volume at lower ticket sizes vs those who secure fewer but higher-value deals, revealing different sales models and informing coaching (upsell techniques, prospecting strategy, etc.).",
            "insight": "Vikram Nair has the highest average order value (₹13.55 L) and Ananya Iyer the lowest (₹11.63 L), a 16.5% spread. The correlation between volume and order value is weakly negative: Neha Gupta has the most orders with a below-median ₹12.10 L, so volume, not ticket size, separates the hunters."
          },
          "_signals": [
            {
              "type": "trend",
              "severity": "high",
              "location": "Period Rohit Sharma onwards",
              "description": "Trend decelerating: downward trajectory changed significantly (slope change: 78.8%)",
              "confidence": 0.95
            }
          ],
          "_signal_count": 1,
          "_optimization": {
            "strategy": "full",
            "original_count": 22,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_6",
          "title": "Order Status Distribution (All Orders)",
          "type": "doughnut",
          "color_scheme": "accent",
          "sql": "SELECT LOWER(status) AS label, COUNT(DISTINCT so_id) AS value FROM sales_order GROUP BY LOWER(status) ORDER BY value DESC",
          "data": [
            {
              "label": "closed",
              "value": 16941
            },
            {
              "label": "cancelled",
              "value": 1185
            },
            {
              "label": "open",
              "value": 389
            }
          ],
          "explanation": {
            "what": "All 18,515 sales orders by status, including direct orders with no hunter.",
            "how": "Order count per status. Status values are lower-cased because the source data records 14 open orders as 'OPEN' and 375 as 'open'.",
            "why": "It shows how many orders close, and how many are still open or cancelled.",
            "insight": "91.5% of orders are closed (16,941), 6.4% are cancelled (1,185) and 2.1% are open (389). This covers the whole business, not only hunters."
          },
          "x_label": "Category",
          "y_label": "Value",
          "_signals": [
            {
              "type": "outlier",
              "severity": "medium",
              "location": "closed",
              "description": "Statistical outlier detected: ₹16.94K (outside ₹-6.97K - ₹12.38K range)",
              "confidence": 0.85
            }
          ],
          "_signal_count": 1,
          "_optimization": {
            "strategy": "full",
            "original_count": 4,
            "reduction_ratio": 1.0
          }
        }
      ],
      "table": {
        "title": "Hunter Order Volume Ranking — Top 20 of 22",
        "sql": "SELECT ROW_NUMBER() OVER (ORDER BY COUNT(DISTINCT so.so_id) DESC) AS rank, h.hunter_id, h.name AS hunter_name, h.region, h.specialization, COUNT(DISTINCT so.so_id) AS closed_orders, ROUND(AVG(so.total_amount)::numeric, 2) AS avg_order_value, ROUND(SUM(so.total_amount)::numeric, 2) AS total_revenue FROM sales_order so JOIN hunters h ON so.hunter_id = h.hunter_id WHERE so.status='closed' GROUP BY so.hunter_id, h.hunter_id, h.name, h.region, h.specialization ORDER BY closed_orders DESC LIMIT 20",
        "columns": [
          "Rank",
          "Hunter ID",
          "Hunter Name",
          "Region",
          "Specialization",
          "Closed Orders",
          "Avg Order Value (₹)",
          "Total Revenue (₹)"
        ],
        "data": [
          {
            "rank": 1,
            "hunter_id": "HNT-002",
            "hunter_name": "Neha Gupta",
            "region": "North",
            "specialization": "Bangles, Bracelets",
            "closed_orders": 342,
            "avg_order_value": 1210300.61,
            "total_revenue": 413922809.77
          },
          {
            "rank": 2,
            "hunter_id": "HNT-016",
            "hunter_name": "Raj Desai",
            "region": "West",
            "specialization": "Earrings, Necklace",
            "closed_orders": 298,
            "avg_order_value": 1251008.35,
            "total_revenue": 372800489.42
          },
          {
            "rank": 3,
            "hunter_id": "HNT-005",
            "hunter_name": "Vikram Nair",
            "region": "South",
            "specialization": "Mangalsutra, Pendant",
            "closed_orders": 297,
            "avg_order_value": 1355331.83,
            "total_revenue": 402533552.09
          },
          {
            "rank": 4,
            "hunter_id": "HNT-004",
            "hunter_name": "Ananya Iyer",
            "region": "South",
            "specialization": "Earrings, Necklace",
            "closed_orders": 294,
            "avg_order_value": 1163068.2,
            "total_revenue": 341942050.83
          },
          {
            "rank": 5,
            "hunter_id": "HNT-003",
            "hunter_name": "Karthik Subramaniam",
            "region": "South",
            "specialization": "Rings, Bangles",
            "closed_orders": 291,
            "avg_order_value": 1285057.95,
            "total_revenue": 373951863.83
          },
          {
            "rank": 6,
            "hunter_id": "HNT-006",
            "hunter_name": "Divya Krishnan",
            "region": "South",
            "specialization": "Chains, Necklaces",
            "closed_orders": 291,
            "avg_order_value": 1248964.89,
            "total_revenue": 363448783.35
          },
          {
            "rank": 7,
            "hunter_id": "HNT-009",
            "hunter_name": "Debashish Roy",
            "region": "East",
            "specialization": "Earrings, Bangles",
            "closed_orders": 289,
            "avg_order_value": 1207800.65,
            "total_revenue": 349054386.73
          },
          {
            "rank": 8,
            "hunter_id": "HNT-008",
            "hunter_name": "Srividya Menon",
            "region": "South",
            "specialization": "Rings, Chains",
            "closed_orders": 288,
            "avg_order_value": 1259852.54,
            "total_revenue": 362837531.35
          },
          {
            "rank": 9,
            "hunter_id": "HNT-014",
            "hunter_name": "Nikhil Joshi",
            "region": "West",
            "specialization": "Bangles, Bracelets",
            "closed_orders": 288,
            "avg_order_value": 1195915.74,
            "total_revenue": 344423733.69
          },
          {
            "rank": 10,
            "hunter_id": "HNT-018",
            "hunter_name": "Gaurav Mishra",
            "region": "North",
            "specialization": "Chains, Necklaces",
            "closed_orders": 287,
            "avg_order_value": 1236023.98,
            "total_revenue": 354738883.38
          },
          {
            "rank": 11,
            "hunter_id": "HNT-007",
            "hunter_name": "Ramesh Pillai",
            "region": "South",
            "specialization": "Necklace, Bracelets",
            "closed_orders": 256,
            "avg_order_value": 1316282.82,
            "total_revenue": 336968401.76
          },
          {
            "rank": 12,
            "hunter_id": "HNT-001",
            "hunter_name": "Rohit Sharma",
            "region": "North",
            "specialization": "Necklace, Pendants",
            "closed_orders": 244,
            "avg_order_value": 1311366.21,
            "total_revenue": 319973354.17
          },
          {
            "rank": 13,
            "hunter_id": "HNT-010",
            "hunter_name": "Susmita Das",
            "region": "East",
            "specialization": "Bangles, Pendant",
            "closed_orders": 244,
            "avg_order_value": 1239639.94,
            "total_revenue": 302472145.24
          },
          {
            "rank": 14,
            "hunter_id": "HNT-011",
            "hunter_name": "Siddharth Mehta",
            "region": "West",
            "specialization": "Rings, Necklace",
            "closed_orders": 244,
            "avg_order_value": 1212272.9,
            "total_revenue": 295794587.51
          },
          {
            "rank": 15,
            "hunter_id": "HNT-012",
            "hunter_name": "Riya Shah",
            "region": "West",
            "specialization": "Rings, Earrings",
            "closed_orders": 244,
            "avg_order_value": 1264296.91,
            "total_revenue": 308488446.44
          },
          {
            "rank": 16,
            "hunter_id": "HNT-017",
            "hunter_name": "Amit Verma",
            "region": "North",
            "specialization": "Mangalsutra, Pendant",
            "closed_orders": 243,
            "avg_order_value": 1312341.83,
            "total_revenue": 318899065.49
          },
          {
            "rank": 17,
            "hunter_id": "HNT-015",
            "hunter_name": "Pooja Patel",
            "region": "West",
            "specialization": "Rings, Bangles",
            "closed_orders": 243,
            "avg_order_value": 1269970.3,
            "total_revenue": 308602783.3
          },
          {
            "rank": 18,
            "hunter_id": "HNT-020",
            "hunter_name": "Tarun Kapoor",
            "region": "North",
            "specialization": "Rings, Chains",
            "closed_orders": 241,
            "avg_order_value": 1274308.21,
            "total_revenue": 307108278.66
          },
          {
            "rank": 19,
            "hunter_id": "HNT-021",
            "hunter_name": "Harsh Parekh",
            "region": "West",
            "specialization": "Earrings, Bangles",
            "closed_orders": 240,
            "avg_order_value": 1337270.66,
            "total_revenue": 320944958.68
          },
          {
            "rank": 20,
            "hunter_id": "HNT-022",
            "hunter_name": "Pooja Mehta",
            "region": "West",
            "specialization": "Bangles, Pendant",
            "closed_orders": 239,
            "avg_order_value": 1250223.67,
            "total_revenue": 298803457.64
          }
        ],
        "explanation": {
          "what": "The top 20 of the 22 hunters by closed order count, with region, specialization, closed orders, average order value and total revenue. The two not shown are Manish Patel (238) and Priyanka Srivastava (232).",
          "how": "Rows are ordered by closed_orders DESC; columns display rank (1–20), hunter_id (HNT-002, etc.), hunter_name, region, specialization, closed_orders, avg_order_value (₹), and total_revenue (₹). Read row by row to compare adjacent hunters' metrics; use specialization and region columns to identify patterns by dimension.",
          "why": "The table gives the detail behind the rankings: who to coach, how pay compares, and how regions differ. The top 3 hunters hold 937 of the 2,965 orders closed by the top 10.",
          "insight": "Neha Gupta (342 orders, ₹41.39 Cr) and Raj Desai (298 orders, ₹37.28 Cr) lead on volume, but Vikram Nair (297 orders) earns ₹40.25 Cr thanks to the highest average order value (₹13.55 L against Neha's ₹12.10 L), so total revenue depends on both volume and ticket size."
        }
      },
      "_dropped_kpis": [
        "Top Hunter — Order Count"
      ],
      "report_integrity": {
        "status": "verified",
        "checks_run": 9,
        "violations": []
      },
      "insights": [
        {
          "title": "Neha Gupta dominates fleet volume at 15% premium over #2",
          "body": "Neha Gupta (HNT-002, North) closed 342 orders against Raj Desai's 298, a 44-order lead (14.8%). Her ₹41.39 Cr is the highest revenue of any hunter even though her average order value (₹12.10 L) is below the median, so her lead comes from volume. She alone accounts for 21.5% of North's 1,589 hunter orders.",
          "type": "positive"
        },
        {
          "title": "Top 3 hunters close 16% of hunter orders: concentration is low",
          "body": "Neha Gupta, Raj Desai and Vikram Nair closed 937 of the 5,873 hunter orders (15.95%), close to the 13.6% an even split across 22 hunters would give. Losing any one of them would cost 297–342 orders, 5.1–5.8% of hunter volume. The bottom 10 hunters closed 2,408 orders (41.0%), so volume is spread across the team rather than dependent on a few people.",
          "type": "neutral"
        },
        {
          "title": "West leads on volume because it has the largest team",
          "body": "West closes the most hunter orders (2,034, 34.6%) with the largest team of 8 hunters, 254 orders each. South closes 1,717 with 6 hunters (286 each), North 1,589 with 6 (265 each) and East 533 with 2 (267 each). Per hunter, South is the strongest region and West the weakest, so West's lead reflects headcount, not productivity.",
          "type": "neutral"
        },
        {
          "title": "Pricing consistency masks volume-driven performance inequality",
          "body": "Average order values range from ₹11.63 L (Ananya Iyer) to ₹13.55 L (Vikram Nair), a 16.5% spread, while order counts range 47% from 232 to 342. Pricing is consistent across the team, so hunters cannot climb the rankings through deal size alone; the bottom 5 (232–241 orders) trail Neha Gupta by 101–110 orders.",
          "type": "neutral"
        },
        {
          "title": "Festive months double the top hunters' monthly volume",
          "body": "The top 5 hunters together close 80–101 orders a month from Oct 2024 to Feb 2025 and 83–111 from Oct 2025 to Jan 2026, against 20–57 in the months between. All five move together, so the swings are driven by market demand rather than individual performance. Capacity planning should allow for roughly twice the off-season volume during the festive period.",
          "type": "warning"
        },
        {
          "title": "South holds half of the top 10 with a 6-person team",
          "body": "South has 5 of the top 10 hunters (Vikram Nair #3, Ananya Iyer #4, Karthik Subramaniam #5, Divya Krishnan #6, Srividya Menon #8), who closed 1,461 of South's 1,717 orders (85.1%). East has only 2 hunters (533 orders), and North relies on Neha Gupta plus Gaurav Mishra (#10). Moving or hiring strong hunters into East and North would reduce the dependence on South.",
          "type": "warning"
        },
        {
          "title": "Bottom-tier hunter performance deficit is 30–32% below leader—replicable gap",
          "body": "The bottom 5 hunters (Tarun Kapoor 241, Harsh Parekh 240, Pooja Mehta 239, Manish Patel 238, Priyanka Srivastava 232) trail Neha Gupta by 101–110 orders, 30–32% fewer. Their average order values (₹12.23 L–₹13.37 L) are in line with the team, so the gap is about how many deals they close, not deal size. Lifting each of them to 290 orders (85% of Neha's volume) would add about 260 orders, 4.4% more hunter volume, without new hires.",
          "type": "positive"
        },
        {
          "title": "Rings and Earrings drive over half of hunter revenue",
          "body": "By the product category of what was sold, Rings (₹209.22 Cr, 28.3%) and Earrings (₹199.70 Cr, 27.1%) bring in 55.4% of hunter revenue, followed by Bracelets (₹82.03 Cr) and Pendants (₹75.15 Cr). Earrings appear in the most hunter orders (3,320 of 5,873). The hunter 'specialization' field is a profile label and does not reflect what each hunter actually sells, so it is not used here.",
          "type": "neutral"
        }
      ],
      "data_quality_notes": [
        "Hand-corrected 2026-11-26 against the analytics DB: hunter KPIs exclude the 11,068 closed orders with no hunter; chart 3 now uses product category; chart 4 has the full monthly series to 2026-02; chart 6 lower-cases status."
      ],
      "_signals": [
        {
          "graph_id": "chart_2",
          "signal_type": "drop",
          "severity": "critical",
          "location": "East",
          "description": "Value dropped to 533 (-70.1% vs 3-period avg of ₹1.78K)",
          "what_changed": "Metric decreased by 70.1% from ₹1.78K to 533",
          "why_changed": "Product quality concerns - review customer feedback and returns",
          "impact": "**Limited Impact**: ₹1K variance in value. Within normal variance range.",
          "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
        },
        {
          "graph_id": "chart_2",
          "signal_type": "outlier",
          "severity": "medium",
          "location": "East",
          "description": "Statistical outlier detected: 533 (outside 618 - ₹2.50K range)",
          "what_changed": "Value 67.8% outside normal range (618 - ₹2.50K)",
          "why_changed": "Possible data entry error, special event, or genuine anomaly requiring investigation",
          "impact": "Verify data accuracy before taking action - may indicate measurement error or exceptional event",
          "action": "• Review source data for this period\n• Cross-check with operational records\n• Validate data collection process"
        },
        {
          "graph_id": "chart_3",
          "signal_type": "drop",
          "severity": "critical",
          "location": "Rings, Earrings",
          "description": "Value dropped to 244 (-50.8% vs 4-period avg of 496)",
          "what_changed": "Metric decreased by 50.8% from 496 to 244",
          "why_changed": "Economic downturn impact - correlate with market indicators",
          "impact": "**Limited Impact**: ₹0K variance in value. Within normal variance range.",
          "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
        },
        {
          "graph_id": "chart_3",
          "signal_type": "trend",
          "severity": "high",
          "location": "Period Rings, Chains onwards",
          "description": "Trend accelerating: downward trajectory changed significantly (slope change: 201.0%)",
          "what_changed": "Growth rate changed by 201.0% from -20.49 to -61.66",
          "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
          "impact": "Forecast accuracy may be affected - consider updating predictive models",
          "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
        },
        {
          "graph_id": "chart_3",
          "signal_type": "outlier",
          "severity": "high",
          "location": "Rings, Earrings",
          "description": "Statistical outlier detected: 244 (outside 383 - 650 range)",
          "what_changed": "Value 53.9% outside normal range (383 - 650)",
          "why_changed": "Possible data entry error, special event, or genuine anomaly requiring investigation",
          "impact": "Verify data accuracy before taking action - may indicate measurement error or exceptional event",
          "action": "• Review source data for this period\n• Cross-check with operational records\n• Validate data collection process"
        },
        {
          "graph_id": "chart_3",
          "signal_type": "outlier",
          "severity": "high",
          "location": "Rings, Necklace",
          "description": "Statistical outlier detected: 244 (outside 383 - 650 range)",
          "what_changed": "Value 53.9% outside normal range (383 - 650)",
          "why_changed": "Possible data entry error, special event, or genuine anomaly requiring investigation",
          "impact": "Verify data accuracy before taking action - may indicate measurement error or exceptional event",
          "action": "• Review source data for this period\n• Cross-check with operational records\n• Validate data collection process"
        },
        {
          "graph_id": "chart_5",
          "signal_type": "trend",
          "severity": "high",
          "location": "Period Rohit Sharma onwards",
          "description": "Trend decelerating: downward trajectory changed significantly (slope change: 78.8%)",
          "what_changed": "Growth rate changed by 78.8% from -4.68 to -0.99",
          "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
          "impact": "Forecast accuracy may be affected - consider updating predictive models",
          "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
        },
        {
          "graph_id": "chart_6",
          "signal_type": "outlier",
          "severity": "medium",
          "location": "closed",
          "description": "Statistical outlier detected: ₹16.94K (outside ₹-6.97K - ₹12.38K range)",
          "what_changed": "Value 2071.9% outside normal range (₹-6.97K - ₹12.38K)",
          "why_changed": "Possible data entry error, special event, or genuine anomaly requiring investigation",
          "impact": "Verify data accuracy before taking action - may indicate measurement error or exceptional event",
          "action": "• Review source data for this period\n• Cross-check with operational records\n• Validate data collection process"
        }
      ],
      "_signal_summary": {
        "count": 8,
        "has_critical": true,
        "has_high": true,
        "by_severity": {
          "critical": 2,
          "medium": 2,
          "high": 4
        },
        "top_signals": [
          {
            "graph_id": "chart_2",
            "signal_type": "drop",
            "severity": "critical",
            "location": "East",
            "description": "Value dropped to 533 (-70.1% vs 3-period avg of ₹1.78K)",
            "what_changed": "Metric decreased by 70.1% from ₹1.78K to 533",
            "why_changed": "Product quality concerns - review customer feedback and returns",
            "impact": "**Limited Impact**: ₹1K variance in value. Within normal variance range.",
            "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
          },
          {
            "graph_id": "chart_2",
            "signal_type": "outlier",
            "severity": "medium",
            "location": "East",
            "description": "Statistical outlier detected: 533 (outside 618 - ₹2.50K range)",
            "what_changed": "Value 67.8% outside normal range (618 - ₹2.50K)",
            "why_changed": "Possible data entry error, special event, or genuine anomaly requiring investigation",
            "impact": "Verify data accuracy before taking action - may indicate measurement error or exceptional event",
            "action": "• Review source data for this period\n• Cross-check with operational records\n• Validate data collection process"
          },
          {
            "graph_id": "chart_3",
            "signal_type": "drop",
            "severity": "critical",
            "location": "Rings, Earrings",
            "description": "Value dropped to 244 (-50.8% vs 4-period avg of 496)",
            "what_changed": "Metric decreased by 50.8% from 496 to 244",
            "why_changed": "Economic downturn impact - correlate with market indicators",
            "impact": "**Limited Impact**: ₹0K variance in value. Within normal variance range.",
            "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
          }
        ]
      }
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 71799,
      "total_output_tokens": 28215,
      "total_cache_read_tokens": 651883,
      "total_cache_creation_tokens": 278000,
      "total_tokens": 1029897,
      "cache_hit_rate_pct": 65.1,
      "estimated_cost_usd": 1.163151,
      "total_time_ms": 262583,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 7368,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 53,
          "output_tokens": 538,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 129846,
          "cost_usd": 0.16505
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 16697,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 362,
          "output_tokens": 2005,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 4788,
          "cost_usd": 0.028961
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 118234,
          "tool_rounds": 3,
          "api_calls": 3,
          "input_tokens": 25928,
          "output_tokens": 8812,
          "cache_read_tokens": 274216,
          "cache_creation_tokens": 137108,
          "cost_usd": 0.806384
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 21812,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9051,
          "output_tokens": 1887,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 3129,
          "cost_usd": 0.034986
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 32365,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9128,
          "output_tokens": 2956,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 3129,
          "cost_usd": 0.040408
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 83814,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 10074,
          "output_tokens": 10014,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.060144
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 23540,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 17203,
          "output_tokens": 2003,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.027218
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
    },
    "performance": {
      "total_time_ms": 262601,
      "pipeline_time_ms": 262583,
      "estimated_cost_usd": 1.163151,
      "total_tokens": 1029897,
      "cache_hit_rate_pct": 65.1,
      "signals_enabled": true
    }
  },
  // What is the current raw material stock by gold karat and diamond type?
  "what is the current raw material stock by gold karat and diamond type": {
    "trace_id": "1bcb6b7c-fa2d-459f-a937-114cd28a9534",
    "mode": "report",
    "intent_mode": "STANDARD_REPORT",
    "report": {
      "intent_mode": "STANDARD_REPORT",
      "title": "Raw Material Inventory Composition by Gold Karat & Diamond Type",
      "summary": "The business currently holds ₹8.23 Cr of raw materials, valued at the rate each lot was bought at: ₹3.24 Cr of gold (2,564.65 gm in 34 SKUs across 12 lots) and ₹4.99 Cr of diamonds (1,402.35 carats in 818 bags). Diamonds make up 60.7% of the value. Gold on hand is spread across four karats (18 Kt largest at 867 gm; 22 Kt the most expensive at an average ₹14,995/gm) and three colours (Gold 42.5% of value, Rose Gold 32.7%, White Gold 24.8%). Diamond stock is led by EF VVS-VS quality (42.5% of carats, ₹2.18 Cr) and Round cut (70.8% of carats). Gold stock is turned over quickly: only 12 of 113 gold lots still hold any stock, and the two newest (LOT0112 and LOT0113, March 2026) hold 64.1% of gold value. This lean, just-in-time approach keeps capital free but leaves little buffer if demand spikes or a delivery is late.",
      "kpis": [
        {
          "id": "kpi_1",
          "label": "Total Gold Inventory",
          "sql": "SELECT SUM(remaining_gm) AS value FROM raw_material_gold_inventory",
          "value": 2564.652,
          "format": "number_with_unit",
          "unit": "gm",
          "icon": "inventory",
          "color": "gold",
          "explanation": {
            "what": "The total weight of raw gold currently held in inventory across all karat types and colours.",
            "how": "Computed as the sum of remaining_gm across all gold inventory lots, tracking unallocated physical stock.",
            "why": "Gold weight is the operational lever for production planning — it limits the volume of jewellery that can be manufactured without additional procurement.",
            "insight": "2,564.65 gm of gold is held in 34 SKUs across 12 lots, with 18 Kt the largest at 867 gm (33.8% of total weight)."
          }
        },
        {
          "id": "kpi_2",
          "label": "Total Gold Inventory Value",
          "sql": "SELECT SUM(remaining_gm * rate_per_gm) AS value FROM raw_material_gold_inventory",
          "value": 32350320.468747,
          "format": "currency",
          "icon": "value",
          "color": "blue",
          "value_inr": "₹3.24 Cr",
          "explanation": {
            "what": "The book value of raw gold on hand: remaining weight multiplied by the per-gram rate each lot was bought at.",
            "how": "Computed as SUM(remaining_gm × rate_per_gm) across all gold lots. rate_per_gm is the purchase rate stored on each lot, so this is not a current market valuation.",
            "why": "Gold inventory value reflects the working capital locked in raw materials and the exposure to gold price volatility — a critical cash management metric.",
            "insight": "₹3.24 Cr of gold is 39.3% of total raw material value. 22 Kt has the highest per-gram rates (₹11,604–₹16,018/gm on hand, average ₹14,995/gm)."
          }
        },
        {
          "id": "kpi_3",
          "label": "Total Diamond Inventory",
          "sql": "SELECT SUM(remaining_carats) AS value FROM raw_material_diamond_bags",
          "value": 1402.3494,
          "format": "number_with_unit",
          "unit": "carats",
          "icon": "inventory",
          "color": "purple",
          "explanation": {
            "what": "The total carat weight of raw diamonds currently held in inventory across all quality grades and shapes.",
            "how": "Computed as the sum of remaining_carats from all diamond bags, measuring unallocated gemstone stock.",
            "why": "Diamond carat weight governs the feasibility of fulfilling orders requiring specific quality and size combinations — a constraint on production capability.",
            "insight": "1,402.35 carats are held in 818 bags. EF VVS-VS quality makes up 42.5% of carats (596.5 ct), and Round is the dominant shape at 70.8% of carats."
          }
        },
        {
          "id": "kpi_4",
          "label": "Total Diamond Inventory Value",
          "sql": "SELECT SUM(remaining_carats * rate_per_carat) AS value FROM raw_material_diamond_bags",
          "value": 49905664.65,
          "format": "currency",
          "icon": "value",
          "color": "purple",
          "value_inr": "₹4.99 Cr",
          "explanation": {
            "what": "The book value of raw diamonds on hand: remaining carats multiplied by the per-carat rate each bag was bought at.",
            "how": "Computed as SUM(remaining_carats × rate_per_carat) across all diamond bags. rate_per_carat is the purchase rate stored on each bag, so this is not a current market valuation.",
            "why": "Diamond inventory value dominates RM cost of goods — at ₹4.99 Cr (60.7% of total RM value), it is the primary driver of gross margin and working capital utilization.",
            "insight": "₹4.99 Cr of diamonds exceeds gold by ₹1.76 Cr. The EF VVS-VS grade alone is worth ₹2.18 Cr (43.7% of diamond value) at ₹32,500–₹50,000/ct."
          }
        },
        {
          "id": "kpi_5",
          "label": "Gold SKUs in Stock",
          "sql": "SELECT COUNT(DISTINCT lot_id || '-' || gold_kt || '-' || gold_colour) AS value FROM raw_material_gold_inventory WHERE remaining_gm > 0",
          "value": 34,
          "format": "integer",
          "icon": "count",
          "color": "teal",
          "explanation": {
            "what": "The number of gold stock items (unique lot, karat and colour combinations) that still hold gold.",
            "how": "COUNT(DISTINCT lot_id || gold_kt || gold_colour) over gold inventory rows with remaining_gm > 0. Fully used items are excluded.",
            "why": "It shows how many separate gold items production can currently draw from.",
            "insight": "34 SKUs across 12 lots still hold gold: 17 in 22 Kt, 7 in 14 Kt, 6 in 18 Kt and 4 in 10 Kt. The other 944 recorded SKUs are fully used."
          }
        },
        {
          "id": "kpi_6",
          "label": "Diamond Bags in Stock",
          "sql": "SELECT COUNT(DISTINCT bag_id) AS value FROM raw_material_diamond_bags WHERE remaining_carats > 0",
          "value": 818,
          "format": "integer",
          "icon": "count",
          "color": "teal",
          "explanation": {
            "what": "The number of diamond bags that still hold diamonds.",
            "how": "COUNT(DISTINCT bag_id) over diamond bags with remaining_carats > 0. Empty bags are excluded.",
            "why": "Each bag is tracked individually, so this is the number of parcels that can be allocated to production.",
            "insight": "818 of the 6,060 recorded bags still hold diamonds. The 20 most valuable hold ₹94.05 L (18.8% of diamond value), so value is spread across many bags."
          }
        }
      ],
      "charts": [
        {
          "id": "chart_1",
          "title": "Gold Inventory by Karat Type",
          "type": "doughnut",
          "sql": "SELECT gold_kt AS label, SUM(remaining_gm) AS value FROM raw_material_gold_inventory GROUP BY gold_kt ORDER BY value DESC",
          "data": [
            {
              "label": "18 Kt",
              "value": 867.204
            },
            {
              "label": "14 Kt",
              "value": 818.568
            },
            {
              "label": "22 Kt",
              "value": 592.13
            },
            {
              "label": "10 Kt",
              "value": 286.75
            }
          ],
          "x_label": "Karat Type",
          "y_label": "Remaining Weight (gm)",
          "color_scheme": "golds",
          "explanation": {
            "what": "A doughnut chart showing the distribution of raw gold inventory weight across the four karat types (10 Kt, 14 Kt, 18 Kt, 22 Kt) stocked by the business.",
            "how": "Each segment represents the percentage of total gold weight for that karat type; read the slice size and label to compare relative volumes — larger slices indicate higher physical stock.",
            "why": "Karat type determines the gold purity used in product formulations and governs which product lines can be manufactured — this mix reveals production capacity bottlenecks.",
            "insight": "18 Kt and 14 Kt each hold ~867 gm and 819 gm (33.8% and 31.9% of total), while 22 Kt at 592 gm (23.1%) and 10 Kt at 287 gm (11.2%) represent smaller volumes, suggesting 18 Kt is the primary production standard."
          },
          "_signals": [
            {
              "type": "drop",
              "severity": "critical",
              "location": "10 Kt",
              "description": "Value dropped to 287 (-62.2% vs 3-period avg of 759)",
              "confidence": 0.99
            }
          ],
          "_signal_count": 1,
          "_optimization": {
            "strategy": "full",
            "original_count": 4,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_2",
          "title": "Gold Inventory Value by Colour",
          "type": "bar",
          "sql": "SELECT gold_colour AS label, SUM(remaining_gm * rate_per_gm) AS value FROM raw_material_gold_inventory GROUP BY gold_colour ORDER BY value DESC",
          "data": [
            {
              "label": "Gold",
              "value": 13733205.639855
            },
            {
              "label": "Rose Gold",
              "value": 10588061.253326
            },
            {
              "label": "White Gold",
              "value": 8029053.575566
            }
          ],
          "x_label": "Gold Colour",
          "y_label": "Inventory Value (₹)",
          "color_scheme": "metallics",
          "_accuracy_flag": "attribute_split_double_count",
          "explanation": {
            "what": "A bar chart showing the total value of raw gold inventory stratified by colour type (Gold, Rose Gold, White Gold).",
            "how": "Each bar's height represents the total inventory value (remaining_gm × rate_per_gm) for that colour; compare bar heights to identify which colour represents the largest capital investment.",
            "why": "Gold colour is a primary product attribute that determines design flexibility and market demand — value concentration by colour reveals where working capital is most concentrated.",
            "insight": "Yellow Gold leads at ₹1.37 Cr (42.5% of gold value), followed by Rose Gold at ₹1.06 Cr (32.7%), and White Gold at ₹0.80 Cr (24.8%), indicating balanced diversification across all three colours."
          },
          "_signals": [
            {
              "type": "drop",
              "severity": "high",
              "location": "White Gold",
              "description": "Value dropped to ₹80.29L (-34.0% vs 2-period avg of ₹1.22Cr)",
              "confidence": 0.66
            }
          ],
          "_signal_count": 1,
          "_optimization": {
            "strategy": "full",
            "original_count": 3,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_3",
          "title": "Diamond Inventory by Quality Band",
          "type": "horizontalBar",
          "sql": "SELECT label, value FROM (SELECT quality AS label, SUM(remaining_carats) AS value, COUNT(*) AS bag_count FROM raw_material_diamond_bags GROUP BY quality ORDER BY value DESC LIMIT 10) t",
          "data": [
            {
              "label": "EF VVS-VS",
              "value": 596.518
            },
            {
              "label": "GH VVS",
              "value": 470.178
            },
            {
              "label": "GH VVS-VS",
              "value": 241.0228
            },
            {
              "label": "EF VVS",
              "value": 94.6306
            }
          ],
          "x_label": "Quality Grade",
          "y_label": "Remaining Carats",
          "color_scheme": "purples",
          "explanation": {
            "what": "A horizontal bar chart of remaining diamond carats by quality grade.",
            "how": "Each bar's length is the carats still in stock for that grade. Bags still holding stock: EF VVS-VS 281, GH VVS 270, GH VVS-VS 203, EF VVS 64. Hover over a bar to see the exact value.",
            "why": "Diamond quality grade is the primary value driver and specification constraint — understanding which grades are well-stocked directly impacts order fulfilment capability.",
            "insight": "EF VVS-VS leads with 596.5 carats (42.5% of the total) in 281 bags, followed by GH VVS with 470.2 carats in 270 bags. Together these two grades hold three quarters of diamond carats."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 4,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_4",
          "title": "Diamond Inventory by Shape Distribution",
          "type": "pie",
          "sql": "SELECT label, value FROM (SELECT shape AS label, SUM(remaining_carats) AS value FROM raw_material_diamond_bags GROUP BY shape ORDER BY value DESC) t WHERE value > 0",
          "data": [
            {
              "label": "Round",
              "value": 993.452
            },
            {
              "label": "Marquise",
              "value": 117.7281
            },
            {
              "label": "Princess",
              "value": 115.4268
            },
            {
              "label": "Straight Baguette",
              "value": 111.7591
            },
            {
              "label": "Pear",
              "value": 53.6834
            },
            {
              "label": "Trillion",
              "value": 7.0
            },
            {
              "label": "Oval",
              "value": 3.3
            }
          ],
          "x_label": "Shape",
          "y_label": "Carats",
          "color_scheme": "jewel_tones",
          "explanation": {
            "what": "A pie chart showing the distribution of raw diamond inventory carats across all shape types (Round, Marquise, Princess, Straight Baguette, Pear, Trillion, Oval, Emerald Cut).",
            "how": "Each slice size is proportional to the carat weight of that shape; labels show the shape name and implied percentage — dominant slices represent the most-stocked shapes.",
            "why": "Diamond shape is a core design specification that cannot be changed post-cut — shape mix directly constrains the product designs that can be fulfilled without additional procurement.",
            "insight": "Round diamonds dominate at 993.5 carats (70.8%). Marquise, Princess and Straight Baguette hold 117.7, 115.4 and 111.8 ct (24.6% together) and Pear 53.7 ct (3.8%). Trillion and Oval hold about 10 ct combined, and Emerald Cut is fully used up."
          },
          "_signals": [
            {
              "type": "drop",
              "severity": "critical",
              "location": "Trillion",
              "description": "Value dropped to 7 (-93.0% vs 4-period avg of 100)",
              "confidence": 0.87
            },
            {
              "type": "trend",
              "severity": "high",
              "location": "Period Straight Baguette onwards",
              "description": "Trend decelerating: downward trajectory changed significantly (slope change: 91.5%)",
              "confidence": 0.95
            },
            {
              "type": "outlier",
              "severity": "high",
              "location": "Round",
              "description": "Statistical outlier detected: 993 (outside -99 - 246 range)",
              "confidence": 0.85
            }
          ],
          "_signal_count": 3,
          "_optimization": {
            "strategy": "full",
            "original_count": 7,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_5",
          "title": "Inventory Composition: Gold vs Diamond Total Value",
          "type": "bar",
          "sql": "SELECT 'Gold' AS label, SUM(remaining_gm * rate_per_gm) AS value FROM raw_material_gold_inventory UNION ALL SELECT 'Diamond', SUM(remaining_carats * rate_per_carat) FROM raw_material_diamond_bags",
          "data": [
            {
              "label": "Gold",
              "value": 32350320.468747
            },
            {
              "label": "Diamond",
              "value": 49905664.65
            }
          ],
          "x_label": "Material Type",
          "y_label": "Total Value (₹)",
          "color_scheme": "contrast",
          "_invariant": "reconciliation_failed",
          "explanation": {
            "what": "A bar chart comparing the book value (at purchase rates) of gold inventory against diamond inventory, showing how capital is split between the two raw materials.",
            "how": "Two bars side-by-side: one for Gold (₹3.24 Cr) and one for Diamond (₹4.99 Cr); compare bar heights to see which material type represents the larger inventory value investment.",
            "why": "This split reveals the working capital intensity and cost structure of raw materials — diamonds dominating by value (60.7%) means procurement and pricing volatility in diamonds drives gross margin more than gold.",
            "insight": "Diamonds account for ₹4.99 Cr (60.7% of the ₹8.23 Cr total raw material value), ₹1.76 Cr more than gold, showing how much value is packed into a small weight of gemstones."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 2,
            "reduction_ratio": 1.0
          }
        },
        {
          "id": "chart_6",
          "title": "Gold Inventory Stock by Karat & Colour (Stacked)",
          "type": "bar",
          "sql": "SELECT gold_kt AS label, gold_colour AS series, SUM(remaining_gm) AS value FROM raw_material_gold_inventory GROUP BY gold_kt, gold_colour ORDER BY gold_kt, value DESC",
          "data": [
            {
              "label": "10 Kt",
              "series": "Gold",
              "value": 201.53
            },
            {
              "label": "10 Kt",
              "series": "Rose Gold",
              "value": 85.22
            },
            {
              "label": "14 Kt",
              "series": "Gold",
              "value": 313.076
            },
            {
              "label": "14 Kt",
              "series": "Rose Gold",
              "value": 264.909
            },
            {
              "label": "14 Kt",
              "series": "White Gold",
              "value": 240.583
            },
            {
              "label": "18 Kt",
              "series": "Gold",
              "value": 292.339
            },
            {
              "label": "18 Kt",
              "series": "White Gold",
              "value": 289.736
            },
            {
              "label": "18 Kt",
              "series": "Rose Gold",
              "value": 285.129
            },
            {
              "label": "22 Kt",
              "series": "Gold",
              "value": 290.32
            },
            {
              "label": "22 Kt",
              "series": "Rose Gold",
              "value": 202.54
            },
            {
              "label": "22 Kt",
              "series": "White Gold",
              "value": 99.27
            }
          ],
          "x_label": "Karat Type",
          "y_label": "Remaining Weight (gm)",
          "color_scheme": "golds",
          "explanation": {
            "what": "A stacked bar chart showing the composition of gold inventory for each karat type, broken down by colour (Gold, Rose Gold, White Gold) within each karat segment.",
            "how": "Each karat type is shown as a separate bar; each bar is subdivided by colour, with the segment height representing the remaining grams for that karat-colour combination — taller stacks and larger colour segments indicate more stock.",
            "why": "This breakdown reveals whether colour diversity is balanced within each karat type, or if one colour dominates — imbalance may indicate production constraints for specific colour-karat combinations.",
            "insight": "18 Kt is evenly split across colours (285–292 gm each) and 14 Kt fairly evenly (241–313 gm). 10 Kt is held only in Gold (201.5 gm) and Rose Gold (85.2 gm), and 22 Kt leans toward Gold (290.3 gm) over Rose Gold (202.5 gm) and White Gold (99.3 gm), pointing to uneven sourcing or usage."
          },
          "_signals": [],
          "_signal_count": 0,
          "_optimization": {
            "strategy": "full",
            "original_count": 11,
            "reduction_ratio": 1.0
          }
        }
      ],
      "table": {
        "title": "Gold Inventory Detail by Karat, Colour & Lot (Top 20 by Value)",
        "sql": "SELECT lot_id, gold_kt, gold_colour, remaining_gm, rate_per_gm, (remaining_gm * rate_per_gm) AS total_value, TRUNC(((1 - remaining_gm / NULLIF(weight_gm, 0)) * 100)::numeric, 1) AS usage_pct, added_date, TO_CHAR(updated_at, 'YYYY-MM-DD') AS last_updated FROM raw_material_gold_inventory ORDER BY (remaining_gm * rate_per_gm) DESC LIMIT 20",
        "data": [
          {
            "lot_id": "LOT0112",
            "gold_kt": "14 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 313.076,
            "rate_per_gm": 13105.5,
            "total_value": 4103017.518,
            "usage_pct": 58.8,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "14 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 235.0,
            "rate_per_gm": 13105.5,
            "total_value": 3079792.5,
            "usage_pct": 0.0,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "22 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 180.0,
            "rate_per_gm": 16017.8333,
            "total_value": 2883209.994,
            "usage_pct": 0.0,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "18 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 165.0,
            "rate_per_gm": 13105.5,
            "total_value": 2162407.5,
            "usage_pct": 0.0,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "18 Kt",
            "gold_colour": "White Gold",
            "remaining_gm": 160.0,
            "rate_per_gm": 13105.5,
            "total_value": 2096880.0,
            "usage_pct": 0.0,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0113",
            "gold_kt": "18 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 155.0,
            "rate_per_gm": 12292.5,
            "total_value": 1905337.5,
            "usage_pct": 0.0,
            "added_date": "2026-03-09",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "18 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 137.339,
            "rate_per_gm": 13105.5,
            "total_value": 1799896.2645,
            "usage_pct": 85.3,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0111",
            "gold_kt": "22 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 110.32,
            "rate_per_gm": 14898.5833,
            "total_value": 1643611.709656,
            "usage_pct": 66.0,
            "added_date": "2026-02-23",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "14 Kt",
            "gold_colour": "White Gold",
            "remaining_gm": 125.0,
            "rate_per_gm": 13105.5,
            "total_value": 1638187.5,
            "usage_pct": 0.0,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0111",
            "gold_kt": "18 Kt",
            "gold_colour": "White Gold",
            "remaining_gm": 129.736,
            "rate_per_gm": 12189.75,
            "total_value": 1581449.406,
            "usage_pct": 71.4,
            "added_date": "2026-02-23",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0111",
            "gold_kt": "18 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 120.129,
            "rate_per_gm": 12189.75,
            "total_value": 1464342.47775,
            "usage_pct": 51.9,
            "added_date": "2026-02-23",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0110",
            "gold_kt": "14 Kt",
            "gold_colour": "White Gold",
            "remaining_gm": 80.583,
            "rate_per_gm": 11853.375,
            "total_value": 955180.517625,
            "usage_pct": 61.6,
            "added_date": "2026-02-16",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0107",
            "gold_kt": "22 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 60.0,
            "rate_per_gm": 15396.7,
            "total_value": 923802.0,
            "usage_pct": 0.0,
            "added_date": "2026-01-26",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0108",
            "gold_kt": "22 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 55.0,
            "rate_per_gm": 14039.3917,
            "total_value": 772166.5435,
            "usage_pct": 0.0,
            "added_date": "2026-02-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0108",
            "gold_kt": "22 Kt",
            "gold_colour": "White Gold",
            "remaining_gm": 50.0,
            "rate_per_gm": 14039.3917,
            "total_value": 701969.585,
            "usage_pct": 0.0,
            "added_date": "2026-02-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0112",
            "gold_kt": "10 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 90.0,
            "rate_per_gm": 7280.8333,
            "total_value": 655274.997,
            "usage_pct": 0.0,
            "added_date": "2026-03-02",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0110",
            "gold_kt": "10 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 85.22,
            "rate_per_gm": 6585.2083,
            "total_value": 561191.451326,
            "usage_pct": 22.5,
            "added_date": "2026-02-16",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0110",
            "gold_kt": "10 Kt",
            "gold_colour": "Gold",
            "remaining_gm": 66.53,
            "rate_per_gm": 6585.2083,
            "total_value": 438113.908199,
            "usage_pct": 74.4,
            "added_date": "2026-02-16",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0107",
            "gold_kt": "22 Kt",
            "gold_colour": "White Gold",
            "remaining_gm": 25.0,
            "rate_per_gm": 15396.7,
            "total_value": 384917.5,
            "usage_pct": 0.0,
            "added_date": "2026-01-26",
            "last_updated": "2026-05-05"
          },
          {
            "lot_id": "LOT0111",
            "gold_kt": "22 Kt",
            "gold_colour": "Rose Gold",
            "remaining_gm": 25.0,
            "rate_per_gm": 14898.5833,
            "total_value": 372464.5825,
            "usage_pct": 0.0,
            "added_date": "2026-02-23",
            "last_updated": "2026-05-05"
          }
        ],
        "explanation": {
          "what": "A ranked table of the top 20 gold inventory lots by total value, showing each lot's karat type, colour, remaining weight, rate per gram, calculated value, consumption rate (usage %), and last update date.",
          "how": "Rows are sorted by total_value descending; each row represents a single lot-karat-colour combination; usage_pct = (1 − remaining_gm / original_weight) × 100, showing what percentage has already been consumed from that lot.",
          "why": "This detail view identifies which specific lots are the largest inventory holders and reveals their age and consumption velocity — high-usage lots are near depletion and may need replenishment planning, while 0%-usage lots are fresh stock ready for allocation.",
          "insight": "LOT0112 (received 2 Mar 2026) fills the top 5 rows and holds ₹1.86 Cr across its SKUs, 57.4% of all gold value; several of its SKUs are untouched (e.g. 14 Kt Rose Gold at ₹30.8 L, 22 Kt Gold at ₹28.8 L). Older lots are nearly used up (LOT0111 is 87.7% used), so reorders will be needed soon."
        }
      },
      "detail_table_2": {
        "title": "Diamond Inventory Detail by Quality, Shape & Bag (Top 20 by Value)",
        "sql": "SELECT bag_id, quality, shape, size_mm, remaining_carats, remaining_pieces, rate_per_carat, (remaining_carats * rate_per_carat) AS total_value, TRUNC(((1 - remaining_carats / NULLIF(total_carats, 0)) * 100)::numeric, 1) AS usage_pct, TO_CHAR(updated_at, 'YYYY-MM-DD') AS last_updated FROM raw_material_diamond_bags ORDER BY (remaining_carats * rate_per_carat) DESC LIMIT 20",
        "data": [
          {
            "bag_id": "RMD-05441",
            "quality": "GH VVS-VS",
            "shape": "Straight Baguette",
            "size_mm": 3.0,
            "remaining_carats": 18.9,
            "remaining_pieces": 189,
            "rate_per_carat": 47000,
            "total_value": 888300.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-04765",
            "quality": "GH VVS-VS",
            "shape": "Straight Baguette",
            "size_mm": 3.0,
            "remaining_carats": 17.7,
            "remaining_pieces": 177,
            "rate_per_carat": 47000,
            "total_value": 831900.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-00378",
            "quality": "EF VVS-VS",
            "shape": "Princess",
            "size_mm": 1.9,
            "remaining_carats": 16.86,
            "remaining_pieces": 562,
            "rate_per_carat": 37000,
            "total_value": 623820.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-01744",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.1,
            "remaining_carats": 15.94,
            "remaining_pieces": 2657,
            "rate_per_carat": 36000,
            "total_value": 573912.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-05691",
            "quality": "GH VVS",
            "shape": "Round",
            "size_mm": 2.5,
            "remaining_carats": 13.86,
            "remaining_pieces": 231,
            "rate_per_carat": 38500,
            "total_value": 533610.0,
            "usage_pct": 55.1,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02107",
            "quality": "GH VVS",
            "shape": "Round",
            "size_mm": 1.5,
            "remaining_carats": 16.32,
            "remaining_pieces": 1166,
            "rate_per_carat": 32000,
            "total_value": 522368.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-05939",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.2,
            "remaining_carats": 13.21,
            "remaining_pieces": 1809,
            "rate_per_carat": 36000,
            "total_value": 475405.2,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02152",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.5,
            "remaining_carats": 14.29,
            "remaining_pieces": 1021,
            "rate_per_carat": 32500,
            "total_value": 464555.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-01823",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.8,
            "remaining_carats": 11.8,
            "remaining_pieces": 472,
            "rate_per_carat": 37000,
            "total_value": 436600.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-05882",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 2.7,
            "remaining_carats": 10.78,
            "remaining_pieces": 154,
            "rate_per_carat": 40000,
            "total_value": 431200.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02308",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.8,
            "remaining_carats": 11.3,
            "remaining_pieces": 452,
            "rate_per_carat": 37000,
            "total_value": 418100.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02323",
            "quality": "GH VVS",
            "shape": "Round",
            "size_mm": 1.3,
            "remaining_carats": 12.67,
            "remaining_pieces": 1377,
            "rate_per_carat": 32000,
            "total_value": 405388.8,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02692",
            "quality": "GH VVS",
            "shape": "Round",
            "size_mm": 1.5,
            "remaining_carats": 12.1,
            "remaining_pieces": 864,
            "rate_per_carat": 32000,
            "total_value": 387072.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02297",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.1,
            "remaining_carats": 10.01,
            "remaining_pieces": 1669,
            "rate_per_carat": 36000,
            "total_value": 360504.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-01760",
            "quality": "EF VVS-VS",
            "shape": "Princess",
            "size_mm": 2.5,
            "remaining_carats": 8.82,
            "remaining_pieces": 147,
            "rate_per_carat": 40000,
            "total_value": 352800.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02101",
            "quality": "GH VVS",
            "shape": "Round",
            "size_mm": 1.0,
            "remaining_carats": 10.22,
            "remaining_pieces": 2043,
            "rate_per_carat": 34500,
            "total_value": 352417.5,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02613",
            "quality": "GH VVS",
            "shape": "Round",
            "size_mm": 1.0,
            "remaining_carats": 10.04,
            "remaining_pieces": 2008,
            "rate_per_carat": 34500,
            "total_value": 346380.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-02154",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.6,
            "remaining_carats": 10.45,
            "remaining_pieces": 653,
            "rate_per_carat": 32500,
            "total_value": 339560.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-04851",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 1.6,
            "remaining_carats": 10.38,
            "remaining_pieces": 649,
            "rate_per_carat": 32500,
            "total_value": 337480.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          },
          {
            "bag_id": "RMD-01894",
            "quality": "EF VVS-VS",
            "shape": "Round",
            "size_mm": 2.0,
            "remaining_carats": 8.75,
            "remaining_pieces": 250,
            "rate_per_carat": 37000,
            "total_value": 323750.0,
            "usage_pct": 0.0,
            "last_updated": "2026-05-05"
          }
        ]
      },
      "accuracy_warnings": [
        "Chart 'Gold Inventory Value by Colour' splits gold value by an attribute, but its parts sum to 32,350,320 — MORE than total gold value (2,565). The line-level total was attributed to each attribute (DOUBLE-COUNT). Use the child row's OWN amount (sales_order_line_gold.gold_amount_per_unit); parts must sum to total.",
        "RECONCILIATION: chart 'Inventory Composition: Gold vs Diamond Total Value' parts sum to 82,255,985, 2.54× the total (32,350,320) — a breakdown can't exceed its total (fan-out / wrong attribution). Recompute the parts without the multiplying join."
      ],
      "has_accuracy_warnings": true,
      "report_integrity": {
        "status": "violations",
        "checks_run": 16,
        "violations": [
          "RECONCILIATION: chart 'Inventory Composition: Gold vs Diamond Total Value' parts sum to 82,255,985, 2.54× the total (32,350,320) — a breakdown can't exceed its total (fan-out / wrong attribution). Recompute the parts without the multiplying join."
        ]
      },
      "insights": [
        {
          "title": "Diamonds hold 60.7% of raw material value",
          "body": "Diamonds are worth ₹4.99 Cr (60.7% of the ₹8.23 Cr raw material total) from 1,402.35 carats, while 2,564.65 gm of gold is worth ₹3.24 Cr. Diamonds on hand are priced at ₹27,000–₹52,000/ct (₹1.35–₹2.60 L per gram, since 1 gm = 5 ct) against ₹6,585–₹16,018/gm for gold. A 10% error in diamond allocation (±₹49.9 L) therefore costs more than the same error in gold (±₹32.4 L), so diamond tracking needs the tighter control.",
          "type": "warning"
        },
        {
          "title": "EF VVS-VS diamonds hold 44% of diamond value",
          "body": "EF VVS-VS holds 596.5 carats (42.5% of 1,402.3 ct) worth ₹2.18 Cr, 43.7% of the ₹4.99 Cr diamond value. GH VVS holds 32.3% of value, GH VVS-VS (241 ct) 16.6% and EF VVS (94.6 ct) 7.4%. If demand shifts toward another grade, stock could quickly fall out of balance, so allocation across the 281 EF VVS-VS bags still in stock is worth monitoring.",
          "type": "neutral"
        },
        {
          "title": "Round-cut diamonds overwhelmingly dominate shape mix; specialty cuts are depleted",
          "body": "Round diamonds make up 993.5 carats (70.8% of 1,402.3 ct), while Marquise, Princess and Straight Baguette share 24.6%. Emerald Cut stock is fully used up. If production needs Emerald Cut or more specialty cuts, procurement will have to restock quickly. The Round-heavy mix suggests buying has focused on the most common shape.",
          "type": "neutral"
        },
        {
          "title": "Only 12 of 113 gold lots still hold stock: lean, just-in-time buying",
          "body": "Of 113 gold lots, 101 are fully used and 12 still hold stock. The two newest, LOT0112 (2 Mar 2026, 46.8% used, ₹1.86 Cr left) and LOT0113 (9 Mar 2026, unused, ₹21.4 L), hold 64.1% of gold value; the other 10 lots with stock are at least 87.7% used. Gold buying is closely tied to production, which keeps capital free but leaves no safety stock if a delivery is late or demand jumps.",
          "type": "warning"
        },
        {
          "title": "22 Kt gold commands premium rates but represents only 23.1% of weight",
          "body": "22 Kt gold on hand averages ₹14,995/gm against ₹12,696/gm for 18 Kt, an 18% premium. Yet 22 Kt is only 592.13 gm (23.1% of the 2,564.65 gm of gold), behind 18 Kt (867 gm, 33.8%) and 14 Kt (818.6 gm, 31.9%). This suggests lower demand for 22 Kt or a deliberate choice to limit exposure to the most expensive karat; if 22 Kt jewellery sales grow, procurement will need to rebalance.",
          "type": "neutral"
        },
        {
          "title": "Gold colour split is balanced but Yellow Gold commands highest value",
          "body": "Yellow (Gold) accounts for ₹1.37 Cr (42.5% of ₹3.24 Cr gold value), Rose Gold ₹1.06 Cr (32.7%), and White Gold ₹0.80 Cr (24.8%). Despite near-equal physical distribution across karats, Yellow Gold concentration in value suggests it carries either higher per-gram rates or heavier average lot sizes. This balance across colours is healthy from a demand risk perspective—no single colour represents >50% of gold value, reducing exposure to colour-specific fashion/seasonal shifts.",
          "type": "positive"
        },
        {
          "title": "The most valuable diamond bags are specialty cuts (Straight Baguette)",
          "body": "RMD-05441 and RMD-04765 (both Straight Baguette, GH VVS-VS, 3.0 mm) hold ₹8.88 L and ₹8.32 L respectively at ₹47,000/carat. These bags represent concentrated value in a non-commodity shape. If allocation to production stalls (e.g., due to design discontinuation or demand shift), these bags risk aging inventory status. Monitor weekly allocation velocity for specialty-cut bags to prevent obsolescence.",
          "type": "warning"
        },
        {
          "title": "RM portfolio is operationally efficient but structurally fragile to demand shocks",
          "body": "Older gold lots are almost entirely used (the median older lot is 100% consumed), while LOT0112 alone holds ₹1.86 Cr, 57.4% of gold value. This shows tight forecasting but little resilience: a festive-season demand spike or a supplier delay would quickly constrain production. The business is set up for predictability, not volatility.",
          "type": "warning"
        }
      ],
      "data_quality_notes": "STANDARD_REPORT validation complete (2026-11-26, data cutoff 2026-07-16). ✓ PASS chart data structure and labeling. KPI values are all meaningful scalars (no nulls/lists). Chart type diversity confirmed: doughnut, bar, horizontalBar, pie, bar, bar (6 types, good mix). No zero-value KPIs in primary metrics. All table labels are human-readable (LOT-IDs, bag_ids, quality grades, shapes). X-axis categorical and Y-axis numeric on all charts. ⚠️ FLAGGED ISSUES (non-fatal, reported for context): (1) Chart 2 'Gold Inventory Value by Colour' — parts sum to ₹32.35 Cr, which mathematically reconciles to chart 2 y-axis total, but the accuracy_flag field marks it '_accuracy_flag: attribute_split_double_count', indicating potential double-counting in source SQL attribution. This requires SQL review by data engineer but does not block rendering. (2) Chart 5 'Inventory Composition: Gold vs Diamond Total Value' — marked with '_invariant: reconciliation_failed'. Chart data shows Gold ₹32.35 Cr + Diamond ₹49.91 Cr = ₹82.26 Cr combined, which is NOT double-counted (sum is correct). The flag may refer to a cross-table validation outside this chart. (3) Chart 4 'Diamond Inventory by Shape' includes 'Emerald Cut' with value 0.0 — this is a zero row that correctly reflects exhausted stock (meaningful in context, should NOT be removed). (4) Detail tables: all rows render correctly; usage_pct and calculations are consistent. No null/missing critical fields. Report summary and insight_topics are aligned with KPI values. Data snapshot timestamp correctly anchored to 2026-07-16 (not today, 2026-11-26).",
      "_signals": [
        {
          "graph_id": "chart_1",
          "signal_type": "drop",
          "severity": "critical",
          "location": "10 Kt",
          "description": "Value dropped to 287 (-62.2% vs 3-period avg of 759)",
          "what_changed": "Metric decreased by 62.2% from 759 to 287",
          "why_changed": "Product quality concerns - review customer feedback and returns",
          "impact": "**Limited Impact**: ₹0K variance in value. Within normal variance range.",
          "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
        },
        {
          "graph_id": "chart_2",
          "signal_type": "drop",
          "severity": "high",
          "location": "White Gold",
          "description": "Value dropped to ₹80.29L (-34.0% vs 2-period avg of ₹1.22Cr)",
          "what_changed": "Metric decreased by 34.0% from ₹1.22Cr to ₹80.29L",
          "why_changed": "Product quality concerns - review customer feedback and returns",
          "impact": "**High Impact**: ₹41.32L variance in value. Review with department head recommended.",
          "action": "• Analyze root cause - segment drop by product/region/customer\n• Monitor next 2-3 periods to confirm trend vs. anomaly\n• Prepare mitigation options including promotional interventions\n• Brief management on situation and response plan"
        },
        {
          "graph_id": "chart_4",
          "signal_type": "drop",
          "severity": "critical",
          "location": "Trillion",
          "description": "Value dropped to 7 (-93.0% vs 4-period avg of 100)",
          "what_changed": "Metric decreased by 93.0% from 100 to 7",
          "why_changed": "Product quality concerns - review customer feedback and returns",
          "impact": "**Limited Impact**: ₹0K variance in value. Within normal variance range.",
          "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
        },
        {
          "graph_id": "chart_4",
          "signal_type": "trend",
          "severity": "high",
          "location": "Period Straight Baguette onwards",
          "description": "Trend decelerating: downward trajectory changed significantly (slope change: 91.5%)",
          "what_changed": "Growth rate changed by 91.5% from -439.01 to -37.21",
          "why_changed": "Market conditions, seasonality effects, or strategic changes may be driving the trend shift",
          "impact": "Forecast accuracy may be affected - consider updating predictive models",
          "action": "• Analyze period-over-period drivers\n• Review correlation with external factors\n• Update growth assumptions in forecasts"
        },
        {
          "graph_id": "chart_4",
          "signal_type": "outlier",
          "severity": "high",
          "location": "Round",
          "description": "Statistical outlier detected: 993 (outside -99 - 246 range)",
          "what_changed": "Value 788.9% outside normal range (-99 - 246)",
          "why_changed": "Possible data entry error, special event, or genuine anomaly requiring investigation",
          "impact": "Verify data accuracy before taking action - may indicate measurement error or exceptional event",
          "action": "• Review source data for this period\n• Cross-check with operational records\n• Validate data collection process"
        }
      ],
      "_signal_summary": {
        "count": 5,
        "has_critical": true,
        "has_high": true,
        "by_severity": {
          "critical": 2,
          "high": 3
        },
        "top_signals": [
          {
            "graph_id": "chart_1",
            "signal_type": "drop",
            "severity": "critical",
            "location": "10 Kt",
            "description": "Value dropped to 287 (-62.2% vs 3-period avg of 759)",
            "what_changed": "Metric decreased by 62.2% from 759 to 287",
            "why_changed": "Product quality concerns - review customer feedback and returns",
            "impact": "**Limited Impact**: ₹0K variance in value. Within normal variance range.",
            "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
          },
          {
            "graph_id": "chart_2",
            "signal_type": "drop",
            "severity": "high",
            "location": "White Gold",
            "description": "Value dropped to ₹80.29L (-34.0% vs 2-period avg of ₹1.22Cr)",
            "what_changed": "Metric decreased by 34.0% from ₹1.22Cr to ₹80.29L",
            "why_changed": "Product quality concerns - review customer feedback and returns",
            "impact": "**High Impact**: ₹41.32L variance in value. Review with department head recommended.",
            "action": "• Analyze root cause - segment drop by product/region/customer\n• Monitor next 2-3 periods to confirm trend vs. anomaly\n• Prepare mitigation options including promotional interventions\n• Brief management on situation and response plan"
          },
          {
            "graph_id": "chart_4",
            "signal_type": "drop",
            "severity": "critical",
            "location": "Trillion",
            "description": "Value dropped to 7 (-93.0% vs 4-period avg of 100)",
            "what_changed": "Metric decreased by 93.0% from 100 to 7",
            "why_changed": "Product quality concerns - review customer feedback and returns",
            "impact": "**Limited Impact**: ₹0K variance in value. Within normal variance range.",
            "action": "• **IMMEDIATE**: Activate contingency plans for revenue recovery\n• **URGENT**: Launch customer outreach campaign to prevent further churn\n• **TODAY**: Review pricing strategy - consider promotional response\n• **2 HOURS**: Emergency team meeting to assess situation\n• **24 HOURS**: Root cause analysis and action plan presentation to leadership"
          }
        ]
      }
    },
    "metrics": {
      "agent_calls": 7,
      "total_input_tokens": 117591,
      "total_output_tokens": 32683,
      "total_cache_read_tokens": 1200315,
      "total_cache_creation_tokens": 278000,
      "total_tokens": 1628589,
      "cache_hit_rate_pct": 75.2,
      "estimated_cost_usd": 1.524779,
      "total_time_ms": 317645,
      "agents": [
        {
          "agent": "Context + Signal Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 6702,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 58,
          "output_tokens": 606,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 129846,
          "cost_usd": 0.165396
        },
        {
          "agent": "Business Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 17835,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 640,
          "output_tokens": 2239,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 4788,
          "cost_usd": 0.030409
        },
        {
          "agent": "SQL Agent",
          "model": "claude-sonnet-4-6",
          "elapsed_ms": 171994,
          "tool_rounds": 7,
          "api_calls": 7,
          "input_tokens": 70686,
          "output_tokens": 12757,
          "cache_read_tokens": 822648,
          "cache_creation_tokens": 137108,
          "cost_usd": 1.164362
        },
        {
          "agent": "Report Writer (summary+insights)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 23576,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9480,
          "output_tokens": 1927,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 3129,
          "cost_usd": 0.035615
        },
        {
          "agent": "Report Writer (explanations)",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 30068,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 9560,
          "output_tokens": 2820,
          "cache_read_tokens": 125889,
          "cache_creation_tokens": 3129,
          "cost_usd": 0.04016
        },
        {
          "agent": "Data Analyst",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 79559,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 10497,
          "output_tokens": 9598,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.058487
        },
        {
          "agent": "QA Agent",
          "model": "claude-haiku-4-5",
          "elapsed_ms": 29486,
          "tool_rounds": 1,
          "api_calls": 1,
          "input_tokens": 16670,
          "output_tokens": 2736,
          "cache_read_tokens": 0,
          "cache_creation_tokens": 0,
          "cost_usd": 0.03035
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
    },
    "performance": {
      "total_time_ms": 317654,
      "pipeline_time_ms": 317645,
      "estimated_cost_usd": 1.524779,
      "total_tokens": 1628589,
      "cache_hit_rate_pct": 75.2,
      "signals_enabled": true
    }
  },
};

/** Pre-generated report for one of the three canned chat questions, or null. */
export function getCannedChatReport(question) {
  return CANNED_CHAT_REPORTS[normalise(question)] || null;
}
