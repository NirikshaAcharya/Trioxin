import random
import time
from supabase import create_client, Client

SUPABASE_URL = "https://dqxdehuktnlwupsdyzbx.supabase.co/"
SUPABASE_KEY = "sb_publishable_6M7qd4wqaAJ8OUfFI3PVqA_dBU7zbnU"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

STATUSES = ["Pending", "In Transit", "Delayed", "Delivered"]
LOCATIONS = ["Scranton Hub", "Allentown", "Harrisburg", "I-84 Highway", "Stamford Branch"]

print("Starting Dunder Mifflin shipment simulator... (Press Ctrl+C to stop)")

while True:
    # 1. Get all current shipments from the database
    response = supabase.table("shipments").select("*").execute()
    shipments = response.data

    if not shipments:
        print("No shipments found! Add a few rows in Supabase first.")
        time.sleep(5)
        continue

    # 2. Pick one random shipment
    shipment = random.choice(shipments)

    # 3. Pick a new status and location
    new_status = random.choice(STATUSES)
    new_location = random.choice(LOCATIONS)

    # 4. Update it in Supabase
    supabase.table("shipments").update({
        "status": new_status,
        "current_location": new_location
    }).eq("id", shipment["id"]).execute()

    print(f"Updated {shipment['tracking_code']} -> {new_status} ({new_location})")

    # 5. Wait 5 seconds before the next update
    time.sleep(5)
