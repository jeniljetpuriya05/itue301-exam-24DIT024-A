import { createContext, useContext, useState } from 'react';
import { INITIAL_HUBS, INITIAL_PARCELS } from '../utils/mockData';
import { calculateParcelCharge } from '../utils/pricing';

const ParcelContext = createContext(null);

export function ParcelProvider({ children }) {
  const [parcels, setParcels] = useState(INITIAL_PARCELS);
  const [hubs] = useState(INITIAL_HUBS);

  const bookParcel = ({ originHub, destinationCity, weightKg, serviceType }) => {
    const numericWeight = Number(weightKg);
    const charge = calculateParcelCharge(numericWeight, serviceType);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newParcel = {
      trackingId: `SP-2026-${randomSuffix}`,
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
      createdAt: new Date().toISOString(),
    };

    setParcels((prev) => [newParcel, ...prev]);
    return newParcel;
  };

  const cancelParcel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId && parcel.status === 'booked'
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  };

  const updateParcelStatus = (trackingId, nextStatus) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: nextStatus } : parcel
      )
    );
  };

  return (
    <ParcelContext.Provider
      value={{
        parcels,
        hubs,
        bookParcel,
        cancelParcel,
        updateParcelStatus,
      }}
    >
      {children}
    </ParcelContext.Provider>
  );
}

export function useParcels() {
  const ctx = useContext(ParcelContext);
  if (!ctx) {
    throw new Error('useParcels must be used inside a ParcelProvider');
  }
  return ctx;
}
