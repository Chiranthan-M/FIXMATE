import React, { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, Loader2, LogOut, ShieldCheck, UserCog, Users } from 'lucide-react';
import { AdminUserRecord, apiService, AuthSession } from '../../services/api';

interface Props {
  session: AuthSession;
  onOpenAdminConsole: () => void;
  onSignedOut: () => void;
}

const initials = (value: string) =>
  value
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

export const DashboardAccountPanel: React.FC<Props> = ({ session, onOpenAdminConsole, onSignedOut }) => {
  const user = session.user;
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.is_staff) return;
    apiService
      .getAuthUsers()
      .then((payload) => setUsers(payload.users))
      .catch(() => setError('Could not load the account directory.'));
  }, [user?.is_staff]);

  if (!user) return null;

  const signOut = async () => {
    await apiService.staffLogout().catch(() => undefined);
    onSignedOut();
  };

  const toggleStaff = async (record: AdminUserRecord) => {
    setBusyId(record.id);
    setError(null);
    try {
      const updated = await apiService.setUserStaff(record.id, !record.is_staff);
      setUsers((previous) =>
        previous.map((entry) => (entry.id === record.id ? { ...entry, is_staff: updated.is_staff } : entry))
      );
    } catch (err: any) {
      setError(err?.message || 'Could not update this account.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fm-admin-wrap">
      <div className="fm-admin-bar">
        <div className="fm-admin-identity">
          <span className="fm-admin-avatar">{initials(user.name || user.email)}</span>
          <div className="fm-admin-identity-copy">
            <div>
              <strong>{user.name || user.email}</strong>
              {user.is_staff && (
                <span className="fm-admin-badge">
                  <ShieldCheck />
                  {user.is_superuser ? 'Superuser' : 'Admin'}
                </span>
              )}
            </div>
            <p>{user.email || user.username}</p>
          </div>
        </div>

        {user.is_staff && (
          <div className="fm-admin-accounts">
            <div className="fm-admin-accounts-head">
              <span className="fm-admin-label">
                <Users />
                User accounts
                <em>({users.length})</em>
              </span>
              <button type="button" className="fm-admin-link fm-variant-ghost" onClick={onOpenAdminConsole}>
                Catalogue & photo review
                <ExternalLink />
              </button>
            </div>

            <div className="fm-admin-chips">
              {users.length === 0 ? (
                <span className="fm-admin-empty">No accounts yet.</span>
              ) : (
                users.slice(0, 8).map((record) => (
                  <span key={record.id} className="fm-admin-chip">
                    <span className="fm-admin-chip-name">{record.name || record.email}</span>
                    <button
                      type="button"
                      disabled={busyId === record.id || record.id === user.id}
                      onClick={() => toggleStaff(record)}
                      title={
                        record.id === user.id
                          ? 'You cannot change your own role here.'
                          : record.is_staff
                            ? 'Remove admin access'
                            : 'Grant admin access'
                      }
                    >
                      {busyId === record.id ? <Loader2 className="fm-spin" /> : <ShieldCheck />}
                      {record.is_staff ? 'Admin' : 'Make admin'}
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        <div className="fm-admin-actions">
          {user.is_staff && (
            <button type="button" className="fm-admin-primary fm-variant-primary" onClick={onOpenAdminConsole}>
              <UserCog />
              Admin console
            </button>
          )}
          <button type="button" className="fm-admin-ghost fm-variant-ghost" onClick={signOut}>
            <LogOut />
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div className="fm-admin-error">
          <AlertTriangle />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};
