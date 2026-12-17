import { useEffect, useState } from 'react';
import { createStaffAccount, fetchStaffList } from '../api.js';

const BANNER_COLOR = {
  PATIENT: 'var(--teal)',
  DOCTOR: 'var(--doctor)',
  NURSE: 'var(--nurse)',
  ADMIN: 'var(--admin)',
};

export function DashboardPage({ user }) {
  const [staff, setStaff] = useState([]);
  const [role, setRole] = useState('DOCTOR');
  const [fullName, setFullName] = useState('');
  const [staffId, setStaffId] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user.role === 'ADMIN') {
      fetchStaffList()
        .then((res) => setStaff(res.staff))
        .catch(() => {});
    }
  }, [user.role]);

  async function handleAddStaff(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const res = await createStaffAccount({
        role,
        fullName,
        staffId,
        department,
        email,
        password,
      });
      setStaff((prev) => [...prev, res.user]);
      setFullName('');
      setStaffId('');
      setEmail('');
      setPassword('');
      setMessage(`Created ${res.user.role} account for ${res.user.fullName} (${res.user.staffId}).`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="main-area">
      <div className="wrap">
        <div className="banner" style={{ background: BANNER_COLOR[user.role] || 'var(--teal)' }}>
          <p style={{ margin: 0, fontSize: 14 }}>Welcome back</p>
          <h1>{user.fullName}</h1>
          <span className="badge">{user.role}</span>
          {user.uhid && <span className="badge">{user.uhid}</span>}
          {user.staffId && <span className="badge">{user.staffId}</span>}
          {user.department && <span className="badge">{user.department}</span>}
          {user.mobile && <span className="badge">+91 {user.mobile}</span>}
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <h3>Account Summary</h3>
          <p style={{ marginTop: 8, fontSize: 15, color: 'var(--ink)' }}>
            You are signed into the <strong>{user.role}</strong> portal and connected to MongoDB.
          </p>
          <p className="small-note" style={{ marginTop: 6 }}>
            Email: {user.email || 'Not set'} · User ID: {user.id}
          </p>
        </div>

        {user.role === 'ADMIN' && (
          <div className="card">
            <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Create Doctor / Nurse Account</h2>
            <p className="small-note" style={{ marginBottom: 18 }}>
              New staff members can immediately sign in from the footer Staff Login.
            </p>

            <form className="form-stack" onSubmit={handleAddStaff}>
              <div className="row-2">
                <div>
                  <label className="field-label" htmlFor="new-role">
                    Role
                  </label>
                  <select
                    id="new-role"
                    className="input"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="DOCTOR">Doctor</option>
                    <option value="NURSE">Nurse</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="new-name">
                    Full Name
                  </label>
                  <input
                    id="new-name"
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Dr. Sneha Patil"
                    required
                  />
                </div>
              </div>

              <div className="row-2">
                <div>
                  <label className="field-label" htmlFor="new-id">
                    Staff ID
                  </label>
                  <input
                    id="new-id"
                    className="input"
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    placeholder="e.g., MMC-67210"
                    required
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="new-dept">
                    Department
                  </label>
                  <input
                    id="new-dept"
                    className="input"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., General Medicine"
                  />
                </div>
              </div>

              <div className="row-2">
                <div>
                  <label className="field-label" htmlFor="new-email">
                    Email
                  </label>
                  <input
                    id="new-email"
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="new-pw">
                    Password (min 6 characters)
                  </label>
                  <input
                    id="new-pw"
                    className="input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create initial password"
                    required
                  />
                </div>
              </div>

              {error && <div className="msg-error">{error}</div>}
              {message && <div className="msg-success">{message}</div>}

              <button
                type="submit"
                className="btn"
                style={{ background: 'var(--admin)' }}
                disabled={saving}
              >
                {saving ? 'Creating...' : 'Create Staff Account'}
              </button>
            </form>

            <h3 style={{ marginTop: 28 }}>Staff Directory ({staff.length})</h3>
            <div className="table-wrap">
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Staff ID</th>
                    <th>Department</th>
                    <th>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <strong>{member.fullName}</strong>
                      </td>
                      <td>{member.role}</td>
                      <td>{member.staffId || '—'}</td>
                      <td>{member.department || '—'}</td>
                      <td>{member.email || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
