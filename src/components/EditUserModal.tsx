import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../services/api';
import { Department, Role, User } from '../types';

interface Props {
  user: User;
  departments: Department[];
  onClose: () => void;
  onSaved: () => void;
}

export function EditUserModal({ user, departments, onClose, onSaved }: Props) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState<Role>(user.role);
  const [departmentId, setDepartmentId] = useState<number | ''>(user.departmentId ?? '');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.patch(`/users/${user.id}`, {
        name,
        email,
        role,
        departmentId: departmentId === '' ? null : Number(departmentId),
        password,
      });
      onSaved();
      onClose();
    } catch (err: any) {
      const message = err.response?.data?.error;
      setError(typeof message === 'string' ? message : 'Could not save account changes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Edit Staff Account</h3>
          <button type="button" onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && <div className="mb-3 p-2.5 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                <option value="EMPLOYEE">Staff / Employee</option>
                <option value="MANAGER">Manager / Supervisor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Department</label>
              <select
                value={departmentId}
                onChange={(event) => setDepartmentId(event.target.value ? Number(event.target.value) : '')}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                <option value="">None</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>{department.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">New Password</label>
            <input
              type="password"
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Leave blank to keep current password"
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
            <p className="text-xs text-slate-500 mt-1">If set, the password must be at least 6 characters.</p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm border rounded-lg">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold rounded-md disabled:opacity-50"
              style={{ backgroundColor: '#EEC41E', color: '#222222' }}
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
