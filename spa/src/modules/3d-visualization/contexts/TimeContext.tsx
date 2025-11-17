/**
 * TimeContext - Global time management for 3D visualization
 * Provides time slider functionality accessible across all 3D components
 */

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

/**
 * Global time state for non-React code access
 */
let globalTimeState = {
  currentTime: new Date(),
  listeners: new Set<(time: Date) => void>()
};

export const getGlobalTime = (): Date => globalTimeState.currentTime;

export const setGlobalTime = (time: Date): void => {
  globalTimeState.currentTime = time;
  globalTimeState.listeners.forEach(listener => listener(time));
};

export const subscribeToGlobalTime = (listener: (time: Date) => void): (() => void) => {
  globalTimeState.listeners.add(listener);
  return () => globalTimeState.listeners.delete(listener);
};

interface TimeContextType {
  currentTime: Date;
  setCurrentTime: (time: Date) => void;
  timeRange: {
    min: Date;
    max: Date;
  };
  setTimeRange: (min: Date, max: Date) => void;
  formatTime: (date: Date) => string;
  getTimeProgress: () => number; // 0-1 progress in the time range
}

const TimeContext = createContext<TimeContextType | undefined>(undefined);

interface TimeProviderProps {
  children: ReactNode;
  initialTime?: Date;
  initialRange?: {
    min: Date;
    max: Date;
  };
}

// Create stable initial values to avoid resetting
const createInitialTime = () => new Date();
const createInitialRange = () => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return {
    min: startOfDay,
    max: endOfDay
  };
};

/**
 * TimeProvider - Provides global time state for 3D visualization
 */
export const TimeProvider: React.FC<TimeProviderProps> = ({ 
  children, 
  initialTime,
  initialRange
}) => {
  const [currentTime, setCurrentTime] = useState<Date>(() => initialTime || createInitialTime());
  const [timeRange, setTimeRangeState] = useState(() => initialRange || createInitialRange());

  // Sincronizar com estado global quando o tempo muda
  const handleSetCurrentTime = useCallback((newTime: Date) => {
    setCurrentTime(newTime);
    setGlobalTime(newTime); // Sincronizar com estado global
    
    // Atualizar range para o dia da nova data automaticamente
    const startOfDay = new Date(newTime.getFullYear(), newTime.getMonth(), newTime.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(newTime.getFullYear(), newTime.getMonth(), newTime.getDate(), 23, 59, 59, 999);
    setTimeRangeState({ min: startOfDay, max: endOfDay });
  }, []);

  const setTimeRange = useCallback((min: Date, max: Date) => {
    setTimeRangeState({ min, max });
  }, []);

  const formatTime = useCallback((date: Date) => {
    return date.toLocaleString('pt-PT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  const getTimeProgress = useCallback(() => {
    const totalRange = timeRange.max.getTime() - timeRange.min.getTime();
    const currentProgress = currentTime.getTime() - timeRange.min.getTime();
    return Math.max(0, Math.min(1, currentProgress / totalRange));
  }, [currentTime, timeRange]);

  const value: TimeContextType = {
    currentTime,
    setCurrentTime: handleSetCurrentTime,
    timeRange,
    setTimeRange,
    formatTime,
    getTimeProgress
  };

  return (
    <TimeContext.Provider value={value}>
      {children}
    </TimeContext.Provider>
  );
};

/**
 * Hook to use time context
 */
export const useTime = (): TimeContextType => {
  const context = useContext(TimeContext);
  if (context === undefined) {
    throw new Error('useTime must be used within a TimeProvider');
  }
  return context;
};