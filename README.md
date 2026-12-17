# Trioxin 

### Smart Shipment Tracking & Inventory Prediction System

PaperTrack is a supply chain management application developed for **EXCEPTIONS 2026 – Branch Wars: Code Edition**.

The application helps businesses monitor shipments, track shipment locations, monitor inventory levels, and identify potential stock shortages.

## Features

### 1. Shipment Tracking
- View all shipments in a centralized dashboard.
- Monitor shipment statuses such as Pending, In Transit, Delayed, and Delivered.
- View shipment locations on an interactive map.
- Receive live updates when shipment information changes.

### 2. Live Shipment Map
- Displays shipment locations using an interactive map.
- Shows shipment details through map markers.
- Updates marker information when shipment coordinates change.
- Uses simulated location updates for demonstration.

### 3. Inventory Management
- Monitor current stock levels.
- Track daily product usage.
- View estimated days until stockout.
- Identify inventory items that require attention.

### 4. Inventory Prediction
- Predict potential inventory shortages.
- Categorize stock risks as Low, Warning, or Critical.
- Recommend quantities for restocking.

##  Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server |
| Bootstrap | UI styling |
| Python | Shipment simulation and inventory prediction |
| Supabase | Database and real-time updates |
| PostgreSQL | Data storage |
| React Leaflet | Interactive shipment map |
| OpenStreetMap | Map data |

##  Project Structure

```text
Trioxin/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── ShipmentMap.jsx
│   │   ├── supabase.js
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── index.html
│
├── shipment_tracker.py
├── inventory_predictor.py
└── README.md
```

*The Python filenames above should match the actual filenames in your repository.*

## ⚙️ Installation and Setup

### Prerequisites
- Node.js and npm
- Python 3
- Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/NirikshaAcharya/Trioxin.git
```

### 2. Navigate to the Frontend

```bash
cd Trioxin/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Supabase

Create a Supabase project and configure the project URL and publishable key in:

```text
frontend/src/supabase.js
```

Never expose your Supabase secret or service-role key in frontend code or GitHub.

### 5. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### 6. Start Shipment Tracking

In a separate terminal, run the Python shipment tracking script from the project root:

```bash
python shipment_tracker.py
```

The script simulates shipment location and status updates in Supabase.

### 7. Run Inventory Prediction

```bash
python inventory_predictor.py
```

Use the actual script filenames if they differ.

## How It Works

1. Shipment and inventory information is stored in Supabase.
2. The Python shipment tracker updates shipment status and coordinates.
3. Supabase Realtime sends database changes to the React application.
4. The shipment dashboard and interactive map display updated information.
5. The inventory prediction script calculates stockout risks and restocking recommendations.

## Project Objective

To improve supply chain visibility and inventory management by combining shipment tracking, real-time database updates, and inventory shortage prediction in one application.

##  Team

**Team Trioxin**

Developed as part of EX
