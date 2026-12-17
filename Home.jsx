import {
  Package,
  Search,
  Truck,
  MapPin,
  ShieldCheck
} from "lucide-react";
import React, { useState } from "react";
import { Package, Search, Truck, MapPin, ShieldCheck } from "lucide-react";
import "./Home.css";





function Home() {
  const [trackingId, setTrackingId] = useState("");

  const handleTrack = (e) => {
    e.preventDefault();
    if (trackingId.trim() === "") {
      alert("Please enter Tracking ID");
    } else {
      alert("Tracking ID: " + trackingId);
    }
  };

  return (
    <div className="home">

      <nav className="navbar">
        <h2><Package /> SwiftTrack</h2>
        <div>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <h1>
            Track Your Shipment
            <span> Anytime, Anywhere</span>
          </h1>

          <p>
            Track your packages easily and get real-time
            shipment status and delivery updates.
          </p>

          <form onSubmit={handleTrack} className="track-form">
            <input
              type="text"
              placeholder="Enter Tracking ID"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
            />

            <button type="submit">
              <Search size={18} /> Track Now
            </button>
          </form>

          <p className="secure">
            <ShieldCheck size={16} />
            Safe and reliable shipment tracking
          </p>
        </div>

        <div className="hero-image">
          <Package size={150} strokeWidth={1.2} />
          <Truck size={65} />
        </div>
      </section>

      <section className="services" id="services">
        <h2>Our Services</h2>

        <div className="service-container">

          <div className="service-card">
            <Package size={35} />
            <h3>Shipment Tracking</h3>
            <p>Track your package using a unique tracking ID.</p>
          </div>

          <div className="service-card">
            <Truck size={35} />
            <h3>Fast Delivery</h3>
            <p>Get information about your shipment journey.</p>
          </div>

          <div className="service-card">
            <MapPin size={35} />
            <h3>Live Updates</h3>
            <p>Stay updated with the latest shipment location.</p>
          </div>

        </div>
      </section>

      <section className="about" id="about">
        <h2>About SwiftTrack</h2>
        <p>
          SwiftTrack is a shipment tracking system that helps
          customers monitor their packages from dispatch
          to final delivery.
        </p>
      </section>

      <footer id="contact">
        <h3>SwiftTrack</h3>
        <p>Reliable Delivery. Real-Time Updates.</p>
        <p>© 2026 SwiftTrack. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default Home;
