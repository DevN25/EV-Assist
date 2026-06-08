import pandas as pd
import numpy as np
import os
from datetime import datetime

def preprocess_mendeley_bmw_i3_telemetry(raw_file_path, output_path):
    print(f"Loading raw telemetry from: {raw_file_path}")
    
    # Mendeley BMW i3 telemetry format typically contains:
    # Timestamp, Voltage(V), Current(A), SOC(%), Speed(km/h), Temperature_C
    
    try:
        df = pd.read_csv(raw_file_path)
    except FileNotFoundError:
        print("ERROR: Raw dataset not found. Please manually download the Mendeley dataset (DOI: 10.17632/7vdkzpnjgj.2) into the raw directory.")
        return

    # Convert Timestamp
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    df = df.sort_values(by='timestamp')

    trips = []
    current_trip = []
    
    # 1. Trip Segmentation Logic
    # A new trip starts if the time gap between pings is > 10 minutes or speed goes from 0 to >0 after a long stop
    time_diff = df['timestamp'].diff().dt.total_seconds()
    trip_ids = (time_diff > 600).cumsum()
    df['trip_id'] = trip_ids

    print(f"Identified {df['trip_id'].nunique()} unique trips.")

    # 2. Trip-Level Feature Extraction
    for trip_id, trip_data in df.groupby('trip_id'):
        if len(trip_data) < 60:
            continue # Skip trips under 1 minute
            
        start_time = trip_data['timestamp'].iloc[0]
        end_time = trip_data['timestamp'].iloc[-1]
        duration_minutes = (end_time - start_time).total_seconds() / 60.0
        
        # Calculate Distance (integral of speed over time)
        # speed is km/h, time diff in hours
        time_diff_hours = trip_data['timestamp'].diff().dt.total_seconds() / 3600.0
        time_diff_hours.fillna(0, inplace=True)
        distance_km = (trip_data['speed_kmh'] * time_diff_hours).sum()
        
        if distance_km < 1.0:
            continue # Skip micro-movements
            
        avg_speed = trip_data['speed_kmh'].mean()
        
        # Energy Consumed Calculation
        # Power (kW) = Voltage (V) * Current (A) / 1000
        # Energy (kWh) = Integral of Power over time
        power_kw = (trip_data['voltage_v'] * trip_data['current_a']) / 1000.0
        energy_kwh = (power_kw * time_diff_hours).sum()
        
        avg_temp = trip_data['temperature_c'].mean()
        
        trips.append({
            'trip_id': trip_id,
            'distance_km': round(distance_km, 3),
            'average_speed_kmh': round(avg_speed, 2),
            'trip_duration_minutes': round(duration_minutes, 2),
            'temperature_c': round(avg_temp, 1),
            'energy_consumed_kwh': round(energy_kwh, 3),
            'vehicle_identifier': 'BMW_i3_60Ah'
        })

    # 3. Export Processed ML-Ready Dataset
    processed_df = pd.DataFrame(trips)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    processed_df.to_csv(output_path, index=False)
    print(f"Successfully processed {len(processed_df)} trips.")
    print(f"Exported to: {output_path}")

if __name__ == "__main__":
    RAW_PATH = "backend/ml_engine/data/raw/mendeley_bmw_i3_telemetry.csv"
    PROCESSED_PATH = "backend/ml_engine/data/processed/ev_route_dataset.csv"
    preprocess_mendeley_bmw_i3_telemetry(RAW_PATH, PROCESSED_PATH)
