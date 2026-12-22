import React, { useEffect, useState } from 'react';
import { ArrowLeft, Camera, KeyRound, Mail, Shield, Building2, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { UserAvatar } from '../components/UserAvatar';

interface Props {
  onBack: () => void;
}

export function ProfileContent() {
  const { user, updateUser } = useAuth();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageSubmitting, setImageSubmitting] = useState(false);
  const [imageError, setImageError] = useState('');
  const [imageSuccess, setImageSuccess] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl('');
      return;
    }

    const url = URL.createObjectURL(selectedImage);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  const handleUploadProfileImage = async () => {
    if (!selectedImage) {
      setImageError('Choose a JPEG or PNG image first.');
      return;
    }

    setImageError('');
    setImageSuccess('');
    setImageSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('image', selectedImage);
      const response = await api.patch('/auth/profile-image', formData);
      updateUser({ profileImageUrl: response.data.user.profileImageUrl });
      setSelectedImage(null);
      setImageSuccess('Profile image updated successfully.');
    } catch (err: any) {
      setImageError(err.response?.data?.error || 'Failed to upload profile image.');
    } finally {
      setImageSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch('/auth/change-password', { currentPassword, newPassword });
      setSuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* User Information Card */}
      <div className="bg-white/75 backdrop-blur-md rounded-xl border border-white/70 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="p-2.5 rounded-lg"
            style={{ backgroundColor: '#FFFBEB', color: '#B5920A' }}
          >
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold m-0" style={{ color: '#222222' }}>
              My Information
            </h2>
            <p className="text-xs m-0" style={{ color: '#646F87' }}>
              Your LogiTask account details
            </p>
          </div>
        </div>

        <div className="mb-5 rounded-lg border border-gray-100 bg-white/70 p-4">
          <div className="flex items-center gap-4">
            <UserAvatar
              name={user?.name || 'User'}
              imageUrl={previewUrl || user?.profileImageUrl}
              className="h-20 w-20 text-xl"
            />
            <div className="min-w-0 flex-1">
              <label className="mb-1 block text-sm font-medium" style={{ color: '#222222' }}>
                Profile image
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(event) => {
                  setSelectedImage(event.target.files?.[0] || null);
                  setImageError('');
                  setImageSuccess('');
                }}
                className="w-full text-xs text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-amber-100 file:px-3 file:py-2 file:font-medium file:text-amber-900"
              />
              <p className="mt-1 text-[11px]" style={{ color: '#646F87' }}>
                JPEG or PNG, up to 5 MB.
              </p>
            </div>
          </div>
          {imageError && <p role="alert" className="mt-3 text-sm text-red-700">{imageError}</p>}
          {imageSuccess && <p role="status" className="mt-3 text-sm text-emerald-700">{imageSuccess}</p>}
          <button
            type="button"
            onClick={handleUploadProfileImage}
            disabled={!selectedImage || imageSubmitting}
            className="mt-3 inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold disabled:opacity-50"
            style={{ backgroundColor: '#EEC41E', color: '#222222' }}
          >
            <Camera className="h-4 w-4" />
            {imageSubmitting ? 'Uploading...' : 'Save Profile Image'}
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/70 border border-gray-100">
            <UserIcon className="w-4 h-4 text-gray-500 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wide m-0" style={{ color: '#646F87' }}>
                Full Name
              </p>
              <p className="text-sm font-semibold m-0" style={{ color: '#222222' }}>
                {user?.name || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/70 border border-gray-100">
            <Mail className="w-4 h-4 text-gray-500 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wide m-0" style={{ color: '#646F87' }}>
                Email Address
              </p>
              <p className="text-sm font-semibold m-0" style={{ color: '#222222' }}>
                {user?.email || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/70 border border-gray-100">
            <Shield className="w-4 h-4 text-gray-500 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wide m-0" style={{ color: '#646F87' }}>
                Role
              </p>
              <p className="text-sm font-semibold m-0" style={{ color: '#222222' }}>
                {user?.role.replace('_', ' ') || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/70 border border-gray-100">
            <Building2 className="w-4 h-4 text-gray-500 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wide m-0" style={{ color: '#646F87' }}>
                Department
              </p>
              <p className="text-sm font-semibold m-0" style={{ color: '#222222' }}>
                {user?.department?.name || 'General'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="bg-white/75 backdrop-blur-md rounded-xl border border-white/70 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="p-2.5 rounded-lg"
            style={{ backgroundColor: '#FFFBEB', color: '#B5920A' }}
          >
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold m-0" style={{ color: '#222222' }}>
              Change Password
            </h2>
            <p className="text-xs m-0" style={{ color: '#646F87' }}>
              Keep your account secure with a strong password
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm border border-emerald-200">
            {success}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: '#222222' }}>
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: '#222222' }}>
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: '#222222' }}>
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold rounded-md transition disabled:opacity-50"
            style={{ backgroundColor: '#EEC41E', color: '#222222' }}
          >
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function ProfilePage({ onBack }: Props) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F7F8FA' }}>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div>
            <h1
              className="leading-tight m-0"
              style={{ fontSize: '24px', fontWeight: 700, color: '#222222', letterSpacing: '-0.5px' }}
            >
              Logi<span style={{ color: '#EEC41E' }}>Task</span>
            </h1>
            <p className="text-xs m-0" style={{ color: '#646F87' }}>
              Account Profile
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-gray-300 text-gray-800 rounded-md hover:bg-gray-50"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProfileContent />
      </main>
    </div>
  );
}
