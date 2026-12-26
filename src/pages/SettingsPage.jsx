import React, { useState, useEffect, useCallback } from 'react';
import { Save, UserCheck, RefreshCw, Loader2 } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/ToastProvider';
import { apiService } from '../api/api_service';

const EMPTY_PROFILE = {
  id: '',
  name: '',
  email: '',
  role: 'admin',
  address: '',
  city: '',
  state: '',
  country: '',
  pincode: '',
  status: 'active',
  createdat: '',
  updatedat: '',
};

export default function SettingsPage() {
  const { addToast } = useToast();

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileErrorMsg, setProfileErrorMsg] = useState('');

  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileErrorMsg('');
    try {
      const res = await apiService.getProfile();
      if (res?.data) {
        setProfile({
          ...EMPTY_PROFILE,
          ...res.data,
          status: (res.data.status || 'active').toLowerCase(),
        });
      }
    } catch (err) {
      setProfileErrorMsg(err?.message || 'Unable to load admin profile from server.');
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfileField = (key, val) => {
    setProfile((prev) => ({ ...prev, [key]: val }));
    if (profileErrors[key]) {
      setProfileErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validateProfile = () => {
    const next = {};
    if (!profile.name.trim()) next.name = 'Name is required';
    if (!profile.address.trim()) next.address = 'Address is required';
    if (!profile.city.trim()) next.city = 'City is required';
    if (!profile.state.trim()) next.state = 'State is required';
    if (!profile.country.trim()) next.country = 'Country is required';
    if (!profile.pincode.trim()) next.pincode = 'Pincode is required';
    setProfileErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!validateProfile()) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required profile fields.',
      });
      return;
    }

    setProfileSaving(true);
    try {
      const payload = {
        name: profile.name.trim(),
        address: profile.address.trim(),
        city: profile.city.trim(),
        state: profile.state.trim(),
        country: profile.country.trim(),
        pincode: profile.pincode.trim(),
        status: profile.status || 'active',
      };
      const res = await apiService.updateProfile(payload);
      if (res?.data) {
        setProfile((prev) => ({ ...prev, ...res.data }));
      }
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: res?.message || 'Administrator profile updated successfully.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Profile Update Failed',
        message: err?.message || 'Could not update administrator profile.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            View and update your administrator profile details.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProfile}
          disabled={profileLoading}
          className="admin-btn admin-btn-outline self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${profileLoading ? 'animate-spin' : ''}`} />
          Refresh Profile
        </button>
      </div>

      {/* Administrator Profile Card */}
      <form onSubmit={handleProfileSave} className="admin-card p-6 space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F5F1] text-[#123C46] flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Administrator Profile</h2>
                {profile.role && (
                  <span className="px-2 py-0.5 rounded-full bg-[#E8F5F1] text-[#123C46] text-[10px] font-bold uppercase">
                    {profile.role}
                  </span>
                )}
                {profile.status && <StatusBadge status={profile.status} />}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {profile.email || 'admin@designirrigation.com'}
              </p>
            </div>
          </div>

          {profile.updatedat && (
            <span className="text-[11px] text-slate-400">
              Last updated: {String(profile.updatedat).slice(0, 10)}
            </span>
          )}
        </div>

        {profileErrorMsg && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
            {profileErrorMsg}
          </div>
        )}

        {profileLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Name *</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => updateProfileField('name', e.target.value)}
                  className={`admin-input ${profileErrors.name ? 'admin-input--error' : ''}`}
                  placeholder="Admin User"
                />
                {profileErrors.name && (
                  <p className="text-xs text-red-600 mt-1">{profileErrors.name}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Status</label>
                <select
                  value={profile.status}
                  onChange={(e) => updateProfileField('status', e.target.value)}
                  className="admin-select"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="admin-label">Address *</label>
                <input
                  type="text"
                  value={profile.address}
                  onChange={(e) => updateProfileField('address', e.target.value)}
                  className={`admin-input ${profileErrors.address ? 'admin-input--error' : ''}`}
                  placeholder="456 Green Park"
                />
                {profileErrors.address && (
                  <p className="text-xs text-red-600 mt-1">{profileErrors.address}</p>
                )}
              </div>

              <div>
                <label className="admin-label">City *</label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) => updateProfileField('city', e.target.value)}
                  className={`admin-input ${profileErrors.city ? 'admin-input--error' : ''}`}
                  placeholder="Chennai"
                />
                {profileErrors.city && (
                  <p className="text-xs text-red-600 mt-1">{profileErrors.city}</p>
                )}
              </div>

              <div>
                <label className="admin-label">State *</label>
                <input
                  type="text"
                  value={profile.state}
                  onChange={(e) => updateProfileField('state', e.target.value)}
                  className={`admin-input ${profileErrors.state ? 'admin-input--error' : ''}`}
                  placeholder="Tamil Nadu"
                />
                {profileErrors.state && (
                  <p className="text-xs text-red-600 mt-1">{profileErrors.state}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Country *</label>
                <input
                  type="text"
                  value={profile.country}
                  onChange={(e) => updateProfileField('country', e.target.value)}
                  className={`admin-input ${profileErrors.country ? 'admin-input--error' : ''}`}
                  placeholder="India"
                />
                {profileErrors.country && (
                  <p className="text-xs text-red-600 mt-1">{profileErrors.country}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Pincode *</label>
                <input
                  type="text"
                  value={profile.pincode}
                  onChange={(e) => updateProfileField('pincode', e.target.value)}
                  className={`admin-input ${profileErrors.pincode ? 'admin-input--error' : ''}`}
                  placeholder="600001"
                />
                {profileErrors.pincode && (
                  <p className="text-xs text-red-600 mt-1">{profileErrors.pincode}</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={profileSaving}
                className="admin-btn admin-btn-primary"
              >
                {profileSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating Profile...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Update Profile
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
