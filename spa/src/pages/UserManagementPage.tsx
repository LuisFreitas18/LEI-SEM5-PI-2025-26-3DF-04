import { FormEvent, useEffect, useMemo, useState } from 'react';
import usersService from '@/services/usersService';
import { AssignUserPayload, InternalUser } from '@/types/user';
import './UserManagementPage.css';
import { useAuth } from '@/contexts/AuthContext';

const ROLE_OPTIONS = [
  'Administrator',
  'PortAuthorityOfficer',
  'PortOperationsSupervisor',
  'LogisticsOperator',
  'ShippingAgentRepresentative',
  'PortOperator',
  'HRManager',
];

const defaultPayload: AssignUserPayload = {
  userId: '',
  email: '',
  name: '',
  roles: ['LogisticsOperator'],
  resendActivationLink: false,
};

const UserManagementPage = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<InternalUser[]>([]);
  const [payload, setPayload] = useState<AssignUserPayload>(defaultPayload);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activationPreview, setActivationPreview] = useState<string | null>(null);

  const currentEmail = useMemo(() => user?.profile?.email as string | undefined, [user?.profile]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await usersService.fetchAll();
      setUsers(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (role: string) => {
    setPayload(prev => {
      const hasRole = prev.roles.includes(role);
      const roles = hasRole
        ? prev.roles.filter(r => r !== role)
        : [...prev.roles, role];
      return { ...prev, roles };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setActivationPreview(null);

    try {
      const response = await usersService.assignRoles({
        ...payload,
        roles: payload.roles.filter(Boolean),
      });
      setMessage(`Roles saved for ${response.name} (${response.email}).`);
      setActivationPreview(response.activationLink || null);
      setPayload(defaultPayload);
      await fetchUsers();
    } catch (err: any) {
      console.error(err);
      const apiError = err?.response?.data?.message || err?.response?.data?.Message;
      setError(apiError || 'Failed to assign roles.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (userId: string) => {
    setLoading(true);
    setError(null);
    setMessage(null);
    setActivationPreview(null);

    try {
      const response = await usersService.resendActivation(userId);
      setMessage(`Activation link sent again to ${response.email}.`);
      setActivationPreview(response.activationLink || null);
    } catch (err: any) {
      console.error(err);
      const apiError = err?.response?.data?.message || err?.response?.data?.Message;
      setError(apiError || 'Failed to resend activation.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualActivate = async (userId: string, userName: string) => {
    if (!confirm(`Activate user ${userName} manually without email confirmation?`)) {
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);
    setActivationPreview(null);

    try {
      const response = await usersService.manualActivate(userId);
      setMessage(`✅ User ${response.name} activated successfully!`);
      await fetchUsers();
    } catch (err: any) {
      console.error(err);
      const apiError = err?.response?.data?.message || err?.response?.data?.Message;
      setError(apiError || 'Failed to activate user.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-management">
      <header className="page-header">
        <div>
          <p className="eyebrow">US 3.2.5 • Internal Roles</p>
          <h1>Authorize Users</h1>
          <p className="lede">
            Assign internal roles using IAM attributes. First-time authorizations stay deactivated and receive a unique
            activation link via email.
          </p>
        </div>
        {currentEmail && <div className="current-admin">Signed in as {currentEmail}</div>}
      </header>

      <section className="card">
        <div className="card-header">
          <div>
            <h2>Assign or Update Roles</h2>
            <p className="muted">Users are looked up by IAM user id; email and name are stored for audit.</p>
          </div>
          <span className="badge accent">Administrator only</span>
        </div>

        <form className="user-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              IAM User ID
              <input
                type="text"
                value={payload.userId}
                onChange={e => setPayload({ ...payload, userId: e.target.value })}
                placeholder="sub claim from IAM"
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={payload.email}
                onChange={e => setPayload({ ...payload, email: e.target.value })}
                placeholder="user@example.com"
                required
              />
            </label>

            <label>
              Name
              <input
                type="text"
                value={payload.name}
                onChange={e => setPayload({ ...payload, name: e.target.value })}
                placeholder="Full name from IAM"
                required
              />
            </label>
          </div>

          <div className="roles-panel">
            <p>Internal Roles</p>
            <div className="role-options">
              {ROLE_OPTIONS.map(role => (
                <label key={role} className="role-chip">
                  <input
                    type="checkbox"
                    checked={payload.roles.includes(role)}
                    onChange={() => toggleRole(role)}
                  />
                  <span>{role}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="inline-flag">
            <input
              type="checkbox"
              checked={payload.resendActivationLink || false}
              onChange={e => setPayload({ ...payload, resendActivationLink: e.target.checked })}
            />
            Resend activation link even if one already exists
          </label>

          <div className="actions">
            <button type="submit" className="primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save roles'}
            </button>
            <button
              type="button"
              className="ghost"
              onClick={() => setPayload(defaultPayload)}
              disabled={loading}
            >
              Clear
            </button>
          </div>
        </form>

        {(message || error || activationPreview) && (
          <div className="feedback">
            {message && <div className="toast success">{message}</div>}
            {error && <div className="toast error">{error}</div>}
            {activationPreview && (
              <div className="toast info">
                Activation link: <a href={activationPreview}>{activationPreview}</a>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-header">
          <h2>Authorized Users</h2>
          <button className="ghost" onClick={fetchUsers} disabled={loading}>
            Refresh
          </button>
        </div>

        {loading && <p className="muted">Loading...</p>}

        {!loading && users.length === 0 && <p className="muted">No users registered yet.</p>}

        {!loading && users.length > 0 && (
          <div className="table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>IAM Id</th>
                  <th>Roles</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td className="mono">{u.userId}</td>
                    <td>{u.roles.join(', ')}</td>
                    <td>
                      <span className={`status-pill ${u.status.toLowerCase()}`}>{u.status}</span>
                    </td>
                    <td>
                      {u.status !== 'Active' && (
                        <>
                          <button className="small" onClick={() => handleResend(u.userId)} disabled={loading}>
                            Resend activation
                          </button>
                          <button 
                            className="small primary" 
                            onClick={() => handleManualActivate(u.userId, u.name)} 
                            disabled={loading}
                            style={{ marginLeft: '8px' }}
                          >
                            ✓ Activate now
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default UserManagementPage;
