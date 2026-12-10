import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Clock, CheckCircle, Target, Trash2 } from 'lucide-react';

export interface LocationData {
  areaName: string;
  pincode: string;
  city: string;
  fullAddress?: string;
}

const DEFAULT_LOCATION: LocationData = {
  areaName: 'Khoraj (SG Highway)',
  pincode: '382421',
  city: 'Gandhinagar',
  fullAddress: 'Shop No. 1, Opp. Vaishnavi Garden View, Khoraj, Gandhinagar - 382421'
};

const INITIAL_RECENT_LOCATIONS: LocationData[] = [
  {
    areaName: 'Khoraj (Shaligram Lakeview)',
    pincode: '382421',
    city: 'Gandhinagar',
    fullAddress: 'Khoraj, Shaligram Lakeview, Gandhinagar'
  },
  {
    areaName: 'Vaishnodevi Circle',
    pincode: '382424',
    city: 'Gandhinagar',
    fullAddress: 'Vaishnodevi Circle, SG Highway, Gandhinagar'
  },
  {
    areaName: 'Gota / Chandkheda',
    pincode: '380060',
    city: 'Ahmedabad',
    fullAddress: 'Gota, SG Highway North, Ahmedabad'
  },
  {
    areaName: 'Kudasan / Infocity',
    pincode: '382016',
    city: 'Gandhinagar',
    fullAddress: 'Kudasan, Infocity Area, Gandhinagar'
  }
];

export const LocationSelector: React.FC = () => {
  const [currentLocation, setCurrentLocation] = useState<LocationData>(() => {
    const saved = localStorage.getItem('vijayrath_delivery_location');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_LOCATION;
      }
    }
    return DEFAULT_LOCATION;
  });

  const [recentLocations, setRecentLocations] = useState<LocationData[]>(() => {
    const saved = localStorage.getItem('vijayrath_recent_locations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_RECENT_LOCATIONS;
      }
    }
    return INITIAL_RECENT_LOCATIONS;
  });

  const [isOpen, setIsOpen] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveRecentLocations = (list: LocationData[]) => {
    setRecentLocations(list);
    localStorage.setItem('vijayrath_recent_locations', JSON.stringify(list));
  };

  const selectLocation = (loc: LocationData) => {
    setCurrentLocation(loc);
    localStorage.setItem('vijayrath_delivery_location', JSON.stringify(loc));
    
    // Add to top of recent locations if not already present
    const filtered = recentLocations.filter(r => r.pincode !== loc.pincode || r.areaName !== loc.areaName);
    const updated = [loc, ...filtered].slice(0, 5);
    saveRecentLocations(updated);

    setIsOpen(false);
  };

  const deleteSingleLocation = (e: React.MouseEvent, locToDelete: LocationData) => {
    e.stopPropagation();
    e.preventDefault();
    const updated = recentLocations.filter(r => r.fullAddress !== locToDelete.fullAddress && r.pincode !== locToDelete.pincode);
    saveRecentLocations(updated);
  };

  const clearAllLocations = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    saveRecentLocations([]);
  };

  const handleDetectGPS = () => {
    setDetecting(true);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;

          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
            if (res.ok) {
              const data = await res.json();
              const addr = data.address || {};
              const detected: LocationData = {
                areaName: addr.suburb || addr.neighbourhood || addr.village || addr.city_district || addr.city || 'Detected Location',
                pincode: addr.postcode ? addr.postcode.replace(/\s+/g, '') : DEFAULT_LOCATION.pincode,
                city: addr.city || addr.town || addr.state_district || DEFAULT_LOCATION.city,
                fullAddress: data.display_name || `${lat.toFixed(4)}, ${lon.toFixed(4)} (GPS)`
              };
              selectLocation(detected);
              setDetecting(false);
              return;
            }
          } catch (e) {
            console.warn('Reverse geocoding error:', e);
          }

          setDetecting(false);
          selectLocation({
            areaName: `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
            pincode: DEFAULT_LOCATION.pincode,
            city: DEFAULT_LOCATION.city,
            fullAddress: `GPS Location Coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}`
          });
        },
        (_error) => {
          setDetecting(false);
          selectLocation(DEFAULT_LOCATION);
        },
        { timeout: 8000 }
      );
    } else {
      setDetecting(false);
      selectLocation(DEFAULT_LOCATION);
    }
  };


  return (
    <div ref={dropdownRef} className="relative font-sans shrink min-w-0">
      {/* HEADER LOCATION BUTTON PILL (Vibrant Red Location Pin) */}
      <div className="flex items-center gap-1 bg-white border border-stone-200/90 hover:border-red-300 rounded-xl px-1.5 sm:px-2.5 py-1 sm:py-1.5 shadow-2xs transition shrink min-w-0 max-w-[110px] sm:max-w-[180px] md:max-w-[220px]">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 sm:gap-1.5 text-stone-800 text-left min-w-0 flex-1 group"
          title="Click to change delivery location"
        >
          {/* Vibrant Red Location Pin Icon */}
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-600 flex items-center justify-center shrink-0 shadow-2xs">
            <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white fill-white" />
          </div>

          {/* Area Name / City */}
          <span className="truncate text-[11px] sm:text-xs font-bold text-stone-800 group-hover:text-red-600 transition">
            {currentLocation.areaName}
          </span>

          {/* Up/Down Arrow Indicator */}
          {isOpen ? (
            <span className="text-[9px] sm:text-[10px] text-red-600 shrink-0 font-bold">▲</span>
          ) : (
            <span className="text-[9px] sm:text-[10px] text-stone-600 shrink-0 font-bold group-hover:text-red-600">▼</span>
          )}
        </button>

        {/* Vertical Separator Line */}
        <div className="h-3.5 sm:h-4 w-px bg-stone-300 mx-0.5 sm:mx-1 shrink-0" />
      </div>

      {/* DROPDOWN POPUP CARD */}
      {isOpen && (
        <div className="fixed sm:absolute top-16 sm:top-full left-3 right-3 sm:left-0 sm:right-auto mt-2 w-auto sm:w-80 md:w-96 bg-white border border-stone-200 rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-stone-100 animate-in fade-in duration-150 max-h-[85vh] overflow-y-auto">
          {/* 🎯 DETECT CURRENT LOCATION (GPS) */}
          <button
            type="button"
            onClick={handleDetectGPS}
            disabled={detecting}
            className="w-full p-3.5 hover:bg-red-50/50 transition flex items-center gap-3 text-left group"
          >
            <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0 group-hover:bg-red-600 group-hover:text-white transition">
              <Target className={`w-4 h-4 ${detecting ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <p className="text-xs font-bold text-red-600 leading-tight">
                {detecting ? 'Detecting your location...' : 'Detect current location'}
              </p>
              <p className="text-[11px] text-stone-400 font-medium">Using GPS</p>
            </div>
          </button>

          {/* 🕒 RECENT LOCATIONS LIST */}
          <div className="p-3.5 space-y-2.5 bg-white">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-stone-800 tracking-tight">
                Recent Locations
              </p>
              {recentLocations.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllLocations}
                  className="text-[10px] font-semibold text-red-600 hover:text-red-700 hover:underline transition"
                >
                  Clear All
                </button>
              )}
            </div>

            {recentLocations.length === 0 ? (
              <p className="text-[11px] text-stone-400 py-1 text-center">
                No recent locations saved.
              </p>
            ) : (
              <div className="space-y-1">
                {recentLocations.map((loc) => {
                  const isSelected = currentLocation.pincode === loc.pincode && currentLocation.areaName === loc.areaName;
                  return (
                    <div
                      key={loc.fullAddress || loc.areaName + loc.pincode}
                      onClick={() => selectLocation(loc)}
                      className={`w-full p-2 rounded-lg text-left transition flex items-center justify-between gap-2 cursor-pointer group ${
                        isSelected
                          ? 'bg-red-50 text-red-700 font-bold border border-red-200'
                          : 'hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <Clock className="w-4 h-4 text-stone-400 group-hover:text-red-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate text-stone-800">
                            {loc.fullAddress || `${loc.areaName}, ${loc.city}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isSelected && <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                        <button
                          type="button"
                          onClick={(e) => deleteSingleLocation(e, loc)}
                          className="p-1 rounded-full text-stone-400 hover:text-red-600 hover:bg-red-100 transition"
                          title="Delete this location"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
