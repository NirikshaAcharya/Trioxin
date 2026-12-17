import json
import math
import time
import urllib.request

SUPABASE_URL = "https://dqxdehuktnlwupsdyzbx.supabase.co"
SUPABASE_KEY = "sb_publishable_6M7qd4wqaAJ8OUfFI3PVqA_dBU7zbnU"

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
}


def fetch_table(table_name):
    url = f"{SUPABASE_URL}/rest/v1/{table_name}?select=*"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


def update_row(table_name, row_id, data):
    url = f"{SUPABASE_URL}/rest/v1/{table_name}?id=eq.{row_id}"
    body = json.dumps(data).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers=HEADERS, method="PATCH")
    with urllib.request.urlopen(req):
        pass


def analyze_inventory():
    items = fetch_table("inventory")
    shipments = fetch_table("shipments")

    # Count delayed shipments from CP1 to factor into risk
    delayed_count = sum(1 for s in shipments if s.get("status") == "Delayed")
    delay_penalty_days = delayed_count * 2  # Assume each delayed shipment adds 2 days risk

    print(f"Checking {len(items)} items (Delayed shipments from CP1: {delayed_count})...")

    for item in items:
        stock = item.get("current_stock", 0)
        usage = item.get("daily_usage", 1) or 1  # avoid divide-by-zero
        lead_time = item.get("lead_time_days", 2)

        days_left = round(stock / usage, 1)
        effective_lead_time = lead_time + delay_penalty_days

        if days_left <= effective_lead_time:
            risk = "Critical"
            # Recommend enough stock for 14 days minus what's left
            reorder_qty = max(0, math.ceil((14 * usage) - stock))
            recommendation = f"URGENT: Reorder {reorder_qty} units immediately!"
        elif days_left <= effective_lead_time + 3:
            risk = "Warning"
            reorder_qty = max(0, math.ceil((10 * usage) - stock))
            recommendation = f"Plan to reorder {reorder_qty} units soon."
        else:
            risk = "Safe"
            reorder_qty = 0
            recommendation = "Stock is healthy. No reorder needed."

        update_row(
            "inventory",
            item["id"],
            {
                "days_until_stockout": days_left,
                "risk_level": risk,
                "reorder_recommendation": recommendation,
                "recommended_qty": reorder_qty,
            },
        )
        print(f"  {item['item_name']}: {days_left} days left → [{risk}] {recommendation}")


print("Starting Inventory Predictor... (Press Ctrl+C to stop)")
while True:
    analyze_inventory()
    print("-" * 50)
    time.sleep(10)
