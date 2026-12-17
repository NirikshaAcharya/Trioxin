import json
import random
import time
import urllib.request

SUPABASE_URL = "https://dqxdehuktnlwupsdyzbx.supabase.co"
SUPABASE_KEY = "sb_publishable_6M7qd4wqaAJ8OUfFI3PVqA_dBU7zbnU"

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
}

STATUS_FLOW = {
    "Pending": ["In Transit"],
    "In Transit": ["In Transit", "Delayed", "Delivered"],
    "Delayed": ["In Transit", "Delivered"],
    "Delivered": ["Delivered"],
}

CHECKPOINTS = [
    "Scranton Hub",
    "Allentown Transit",
    "Harrisburg Checkpoint",
    "I-84 Highway",
    "Newark Hub",
    "Stamford Branch",
]


def get_shipments():
    url = f"{SUPABASE_URL}/rest/v1/shipments?select=*"
    print("Calling URL:", url)
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        print("SUPABASE ERROR:", e.read().decode())
        raise

def update_shipment(shipment_id, data):
    body = json.dumps(data).encode("utf-8")
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/shipments?id=eq.{shipment_id}",
        data=body,
        headers=HEADERS,
        method="PATCH",
    )
    try:
        with urllib.request.urlopen(req):
            pass
    except urllib.error.HTTPError as e:
        print("SUPABASE UPDATE ERROR:", e.read().decode())
        raise

while True:
    shipments = get_shipments()
    if not shipments:
        print("No shipments found! Add a few rows in Supabase first.")
        time.sleep(5)
        continue

    active = [s for s in shipments if s.get("status") != "Delivered"]
    if not active:
        print("All shipments delivered! Resetting them back to Pending...")
        for s in shipments:
            update_shipment(s["id"], {"status": "Pending", "current_location": "Scranton Hub"})
        time.sleep(5)
        continue

    shipment = random.choice(active)
    current_status = shipment.get("status", "Pending")
    new_status = random.choice(STATUS_FLOW.get(current_status, ["In Transit"]))
    new_location = (
        shipment["destination"]
        if new_status == "Delivered"
        else random.choice(CHECKPOINTS)
    )

    update_shipment(shipment["id"], {"status": new_status, "current_location": new_location})
    print(f"Updated {shipment['tracking_code']}: {current_status} → {new_status} ({new_location})")
    time.sleep(5)
    print(f"Updated {shipment['tracking_code']} -> {new_status} ({new_location})")

    # 5. Wait 5 seconds before the next update
    time.sleep(5)
