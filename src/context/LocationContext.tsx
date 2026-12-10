import React, { createContext, useContext, useState, useEffect } from 'react';
import { DB } from '../services/db';
import { CustomerLocation } from '../types';

interface LocationContextType {
  location: CustomerLocation | null;
  loading: boolean;
  requestLocation: () => Promise<CustomerLocation>;
  revalidateWithSubtotal: (subtotal: number) => Promise<CustomerLocation | null>;
  resetLocationState: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

const LOCATION_STORAGE_KEY = 'vr_customer_location_v1';

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [location, setLocation] = useState<CustomerLocation | null>(() => {
    const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(false);

  // Function to request device geolocation
  const requestLocation = async (): Promise<CustomerLocation> => {
    setLoading(true);

    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        const errorLoc: CustomerLocation = {
          latitude: 0,
          longitude: 0,
          accuracy: 0,
          distance_km: 0,
          is_eligible: false,
          timestamp: new Date().toISOString(),
          status: 'LOCATION_ERROR',
          message: 'Geolocation is not supported by your browser or device.'
        };
        setLocation(errorLoc);
        setLoading(false);
        resolve(errorLoc);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const accuracy = position.coords.accuracy;

          // Check if accuracy is acceptable (<= 5000 meters)
          if (accuracy > 5000) {
            const poorAccLoc: CustomerLocation = {
              latitude: lat,
              longitude: lon,
              accuracy: accuracy,
              distance_km: 0,
              is_eligible: false,
              timestamp: new Date().toISOString(),
              status: 'POOR_ACCURACY',
              message: 'Unable to accurately determine your location. Please enable location services and try again.'
            };
            setLocation(poorAccLoc);
            setLoading(false);
            resolve(poorAccLoc);
            return;
          }

          // Evaluate against DB business settings
          const evalRes = await DB.calculateDeliveryEligibilityAndFee(lat, lon, 0);

          const locResult: CustomerLocation = {
            latitude: lat,
            longitude: lon,
            accuracy: accuracy,
            distance_km: evalRes.distance_km,
            is_eligible: evalRes.is_eligible,
            timestamp: new Date().toISOString(),
            status: evalRes.status as any,
            message: evalRes.message
          };

          setLocation(locResult);
          localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(locResult));
          setLoading(false);
          resolve(locResult);
        },
        (error) => {
          console.warn('Geolocation permission or retrieval error:', error);
          let statusType: CustomerLocation['status'] = 'LOCATION_ERROR';
          let msg = 'Unable to determine location. Please enable location services and try again.';

          if (error.code === error.PERMISSION_DENIED) {
            statusType = 'PERMISSION_REQUIRED';
            msg = 'Location permission is required to check delivery availability. Please enable location permission in browser.';
          }

          const deniedLoc: CustomerLocation = {
            latitude: 0,
            longitude: 0,
            accuracy: 0,
            distance_km: 0,
            is_eligible: false,
            timestamp: new Date().toISOString(),
            status: statusType,
            message: msg
          };

          setLocation(deniedLoc);
          setLoading(false);
          resolve(deniedLoc);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    });
  };

  const revalidateWithSubtotal = async (subtotal: number): Promise<CustomerLocation | null> => {
    if (!location || location.latitude === 0) return null;
    const evalRes = await DB.calculateDeliveryEligibilityAndFee(location.latitude, location.longitude, subtotal);
    const updatedLoc: CustomerLocation = {
      ...location,
      distance_km: evalRes.distance_km,
      is_eligible: evalRes.is_eligible,
      status: evalRes.status as any,
      message: evalRes.message
    };
    setLocation(updatedLoc);
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(updatedLoc));
    return updatedLoc;
  };

  const resetLocationState = () => {
    localStorage.removeItem(LOCATION_STORAGE_KEY);
    setLocation(null);
  };

  return (
    <LocationContext.Provider
      value={{
        location,
        loading,
        requestLocation,
        revalidateWithSubtotal,
        resetLocationState
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};
