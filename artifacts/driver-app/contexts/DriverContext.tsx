import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface DriverContextType {
  driverId: number | null;
  setDriverId: (id: number | null) => Promise<void>;
  isLoading: boolean;
}

const DriverContext = createContext<DriverContextType | null>(null);

export function DriverProvider({ children }: { children: React.ReactNode }) {
  const [driverId, setDriverIdState] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDriverId = async () => {
      try {
        const stored = await AsyncStorage.getItem("@driverApp/driverId");
        if (stored) {
          setDriverIdState(Number(stored));
        }
      } catch (e) {
        console.error("Failed to load driver ID", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadDriverId();
  }, []);

  const setDriverId = async (id: number | null) => {
    try {
      if (id === null) {
        await AsyncStorage.removeItem("@driverApp/driverId");
      } else {
        await AsyncStorage.setItem("@driverApp/driverId", id.toString());
      }
      setDriverIdState(id);
    } catch (e) {
      console.error("Failed to save driver ID", e);
    }
  };

  return (
    <DriverContext.Provider value={{ driverId, setDriverId, isLoading }}>
      {children}
    </DriverContext.Provider>
  );
}

export function useDriverContext() {
  const context = useContext(DriverContext);
  if (!context) {
    throw new Error("useDriverContext must be used within a DriverProvider");
  }
  return context;
}
