# ⚡ EV-Assist: Intelligent EV Travel Planner & Assistant

EV-Assist is a smart Electric Vehicle (EV) travel planning and assistance platform designed to reduce range anxiety and improve long-distance EV travel experiences.

The system combines route planning, battery prediction, charging station intelligence, weather-aware range estimation, dynamic trip replanning, and EV tourism recommendations into a unified platform.

---

## 🎯 Project Objective

Electric Vehicle users often face challenges such as:

* Range anxiety
* Charging station uncertainty
* Weather-related battery degradation
* Lack of intelligent route planning
* Limited tourism integration during long trips

EV-Assist addresses these challenges using data-driven algorithms and real-time external services to create safer, smarter, and more enjoyable EV journeys.

---

## 🚀 Key Features

### 🔋 Range Anxiety Index (RAI)

A custom metric that evaluates the anxiety level associated with a planned route based on:

* Battery state
* Charger availability
* Charger spacing
* Weather conditions
* Route characteristics

---

### 🛣️ Route Reliability Score (RRS)

A route quality metric that measures:

* Charger density
* Infrastructure reliability
* Fast charger availability
* Route safety margins

---

### 🌦️ Weather-Aware Battery Prediction

Battery consumption forecasting that considers:

* Temperature
* Weather conditions
* Route distance
* Vehicle efficiency

---

### 🔄 Dynamic Trip Replanning

Automatically identifies alternative charging strategies when:

* Battery levels become critical
* Chargers become unavailable
* Route conditions change

---

### 🏨 EV Tourism Planner

Recommends:

* Restaurants
* Hotels
* Tourist attractions
* Points of Interest (POIs)

along charging corridors and travel routes.

---

### 💰 Trip Cost Estimation

Predicts:

* Charging costs
* Energy consumption
* Estimated travel expenses

for complete journeys.

---

## 🏗️ System Architecture

```text
Frontend (React + Vite)
            │
            ▼
REST API Layer
            │
            ▼
Backend (Node.js + Express)
            │
 ┌──────────┼──────────┐
 ▼          ▼          ▼
Algorithms  Services   Integrations
            │
            ▼
MongoDB Database
            │
            ▼
External APIs
```

### External Integrations

* Google Maps Platform
* Google Places API
* OpenWeather API
* Open Charge Map API

---

## 🧠 Core Innovations

### Range Anxiety Index (RAI)

Novel metric developed to quantify EV driver confidence on a route.

### Route Reliability Score (RRS)

Infrastructure-focused route evaluation metric.

### Weather-Aware Battery Intelligence

Predictive battery consumption modeling.

### Tourism-Aware EV Routing

Combines travel planning and tourism recommendations with EV charging logistics.

---

## 🛠️ Technology Stack

### Frontend

* React
* Vite
* Tailwind CSS
* React Router
* Axios
* Zustand
* React Leaflet

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* Zod
* JWT Authentication

### APIs

* Google Maps
* Google Places
* OpenWeather
* Open Charge Map

---

## 📂 Project Structure

```text
EV-Assist/
│
├── backend/
│   ├── src/
│   │   ├── algorithms/
│   │   ├── controllers/
│   │   ├── integrations/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── orchestrators/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── stores/
│   │   └── hooks/
│
└── documentation/
```

---

## 📈 Development Status

### Completed

* Backend Architecture
* Database Design
* API Integration Layer
* Algorithm Layer
* Service Layer
* Orchestrator Layer
* Controller Layer
* Middleware Layer
* Route Layer
* Backend Verification
* Frontend Architecture
* Frontend Environment Setup

### In Progress

* Frontend State Management
* React Routing
* UI Component Library
* Dashboard Development
* Trip Planner Interface

### Planned

* Backend Integration
* End-to-End Testing
* Deployment
* Performance Optimization

---

## 🎓 Academic Context

This project is being developed as a Final Year Engineering Project focused on:

* Intelligent Transportation Systems
* Electric Vehicle Technology
* Route Optimization
* Software Engineering
* Full Stack Development
* Data-Driven Decision Support Systems

---

## 👨‍💻 Author

**Dev N**

Final Year Engineering Project

---

## 📜 License

This project is developed for academic and educational purposes.
