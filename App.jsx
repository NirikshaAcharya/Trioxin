
import React, { useState } from 'react';
import Navbar from './components/navbar';
import Dashboard from './components/dashboard';
import TrackShipment from './components/trackshipment';
import ShipmentMap from './components/shipmentmap';
import ShipmentList from './components/shipmentlist';

function App() {

  const [trackingId, setTrackingId] = useState('');

  return (
    <>
      <Navbar />

      <div className="container mt-4">
        <h2>Shipment Tracking Dashboard</h2>

        <p className="text-muted">
          Monitor and manage your shipments easily.
        </p>

        <Dashboard />

        <TrackShipment
          onTrack={(id) => setTrackingId(id)}
        />

        <ShipmentMap trackingId={trackingId} />

        <ShipmentList />
      </div>
    </>
  );
}

export default App;

