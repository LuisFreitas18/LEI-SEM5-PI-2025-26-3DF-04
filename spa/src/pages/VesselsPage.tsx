import { useState, useEffect } from 'react';
import { vesselService } from '@/services';
import { Vessel } from '@/types/vessel.types';
import './VesselsPage.css';

/**
 * Vessels Page
 * Displays and manages vessels
 */
const VesselsPage = () => {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVessels();
  }, []);

  const loadVessels = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselService.getAllVessels();
      setVessels(data);
    } catch (err) {
      setError('Failed to load vessels. Please try again later.');
      console.error('Error loading vessels:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading vessels...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="vessels-page">
      <h1>Vessels Management</h1>
      
      <div className="vessels-header">
        <button className="btn-primary">Add New Vessel</button>
      </div>

      {vessels.length === 0 ? (
        <div className="empty-state">
          <p>No vessels found. Add your first vessel to get started.</p>
        </div>
      ) : (
        <div className="vessels-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>IMO Number</th>
                <th>Call Sign</th>
                <th>Capacity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vessels.map((vessel) => (
                <tr key={vessel.id}>
                  <td>{vessel.name}</td>
                  <td>{vessel.imoNumber}</td>
                  <td>{vessel.callSign}</td>
                  <td>{vessel.capacity || 'N/A'}</td>
                  <td>
                    <button className="btn-small">Edit</button>
                    <button className="btn-small btn-danger">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VesselsPage;
