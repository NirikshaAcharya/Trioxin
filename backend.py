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
    {
        "name": "Bengaluru",
        "latitude": 12.9716,
        "longitude": 77.5946
    },
    {
        "name": "Ramanagara",
        "latitude": 12.7150,
        "longitude": 77.2810
    },
    {
        "name": "Mandya",
        "latitude": 12.5220,
        "longitude": 76.9000
    },
    {
        "name": "Mysuru",
        "latitude": 12.2958,
        "longitude": 76.6394
    },
    {
        "name": "Tumakuru",
        "latitude": 13.3379,
        "longitude": 77.1173
    },
    {
        "name": "Hubballi",
        "latitude": 15.3647,
        "longitude": 75.1240
    },
    {
        "name": "Mangaluru",
        "latitude": 12.9141,
        "longitude": 74.8560
    }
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
        with urllib.request.urlopen(req) as response:
            print("UPDATE SUCCESS:", response.status)
            print("UPDATED DATA:", data)

    except urllib.error.HTTPError as e:
        print("SUPABASE UPDATE ERROR:", e.read().decode())
        raise
while True:
    shipments = get_shipments()

    if not shipments:
        print("No shipments found!")
        time.sleep(5)
        continue

    active = [s for s in shipments if s.get("status") != "Delivered"]

    if not active:
        print("All shipments delivered! Resetting...")
        for s in shipments:
            update_shipment(s["id"], {
                "status": "Pending",
                "current_location": "Scranton Hub"
            })
        time.sleep(5)
        continue

    shipment = random.choice(active)
    current_status = shipment.get("status", "Pending")
    new_status = random.choice(STATUS_FLOW.get(current_status, ["In Transit"]))

    checkpoint = random.choice(CHECKPOINTS)

    new_location = (
        shipment["destination"]
        if new_status == "Delivered"
        else checkpoint["name"]
    )

    if new_status == "Delivered":
        latitude = 12.2958
        longitude = 76.6394
    else:
        latitude = checkpoint["latitude"]
        longitude = checkpoint["longitude"]

    update_shipment(
        shipment["id"],
        {
            "status": new_status,
            "current_location": new_location,
            "latitude": latitude,
            "longitude": longitude
        }
    )

    print(
        f"Updated {shipment['tracking_code']}: "
        f"{current_status} → {new_status} ({new_location})"
    )

    time.sleep(5)
