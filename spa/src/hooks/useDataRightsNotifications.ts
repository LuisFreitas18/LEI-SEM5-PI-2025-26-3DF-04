import { useState, useEffect } from 'react';
import dataRightsService, { DataRightsRequest } from '../services/api/dataRightsService';

/**
 * Hook to manage Data Rights notifications
 * Detects recently completed/rejected requests and provides notification count
 * @param isAuthenticated - Only check for updates when user is authenticated
 */
export const useDataRightsNotifications = (isAuthenticated: boolean = false) => {
  const [notificationCount, setNotificationCount] = useState(0);
  const [newUpdates, setNewUpdates] = useState<DataRightsRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const checkForUpdates = async () => {
    // Don't check if not authenticated
    if (!isAuthenticated) {
      return;
    }

    // Don't check in Cypress test mode - interceptors handle it
    if (typeof window !== 'undefined' && (window as any).Cypress) {
      console.log('🧪 Cypress detected - skipping real API call for notifications');
      return;
    }

    try {
      setLoading(true);
      const requests = await dataRightsService.getMyRequests();
      const updates = detectNewUpdates(requests);
      setNewUpdates(updates);
      setNotificationCount(updates.length);
    } catch (err) {
      console.error('Error checking for data rights updates:', err);
      // Silently fail - don't break the UI
    } finally {
      setLoading(false);
    }
  };

  const detectNewUpdates = (allRequests: DataRightsRequest[]): DataRightsRequest[] => {
    const lastCheck = localStorage.getItem('dataRights_lastCheck');
    const lastCheckDate = lastCheck ? new Date(lastCheck) : new Date(0);
    const now = new Date();
    const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    return allRequests.filter(req => {
      // Only completed or rejected requests
      if (req.status !== 'Completed' && req.status !== 'Rejected') return false;
      
      // Must have completion date
      if (!req.completionDate) return false;
      
      const completionDate = new Date(req.completionDate);
      
      // Completed/rejected in last 48h AND after last check
      return completionDate > fortyEightHoursAgo && completionDate > lastCheckDate;
    });
  };

  const markAsSeen = () => {
    localStorage.setItem('dataRights_lastCheck', new Date().toISOString());
    setNotificationCount(0);
    setNewUpdates([]);
  };

  // Check for updates when authentication status changes
  useEffect(() => {
    if (isAuthenticated) {
      checkForUpdates();
    }
  }, [isAuthenticated]);

  return {
    notificationCount,
    newUpdates,
    loading,
    checkForUpdates,
    markAsSeen
  };
};
