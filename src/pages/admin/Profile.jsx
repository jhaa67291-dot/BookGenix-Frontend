import React, { useState, useEffect, useRef } from 'react';
import { 
  FaUserCircle, FaSave, FaLock, FaEnvelope, FaShieldAlt, FaCalendarAlt, 
  FaMapMarkerAlt, FaCircle, FaCamera, FaBook, FaShoppingCart, FaUsers, 
  FaChartLine, FaCheckCircle, FaEye, FaEyeSlash 
} from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API } from '../../config';
import { Link } from 'react-router-dom';

export default function Profile() {
  const [profileData, setProfileData] = useState({
    name: 'Super Admin',
    email: 'admin@bookgen.com',
    role: 'ADMIN',
    joinedDate: 'Joined 12 Jan 2024',
    location: 'India',
    status: 'Active',
    phone: '+91 98765 43210',
    photo: ''
  });
  
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fileInputRef = useRef(null);

  const getAuthHeader = () => {
    return {
      headers: { Authorization: `Bearer ${sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken')}` }
    };
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API}/admin/profile`, getAuthHeader());
      if (res.data.success) {
        const data = res.data.data;
        const joinedDate = new Date(data.createdAt).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        });
        
        setProfileData({
          name: data.name || '',
          email: data.email || '',
          role: data.role || 'client',
          joinedDate: `Joined ${joinedDate}`,
          location: data.location || '',
          status: data.status || 'active',
          phone: data.phone || '',
          photo: data.profilePhoto || ''
        });
      }
    } catch (err) {
      toast.error('Failed to load profile data');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`${API}/admin/profile`, {
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        location: profileData.location
      }, getAuthHeader());
      
      if (res.data.success) {
        toast.success('Profile updated successfully!');
        if (res.data.token) {
           localStorage.setItem('adminToken', res.data.token);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if(passwords.new !== passwords.confirm) {
      toast.error("New passwords don't match!");
      return;
    }
    try {
      const res = await axios.put(`${API}/admin/change-password`, {
        oldPassword: passwords.current,
        newPassword: passwords.new
      }, getAuthHeader());

      if (res.data.success) {
        toast.success('Password changed successfully!');
        setPasswords({ current: '', new: '', confirm: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    try {
      const res = await axios.post(`${API}/admin/profile/upload`, formData, {
        headers: {
          ...getAuthHeader().headers,
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        toast.success('Profile photo updated!');
        setProfileData({ ...profileData, photo: res.data.photoUrl });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload photo');
    }
  };

  const roleLabel =
    (profileData.role || '').toLowerCase() === 'superadmin'
      ? 'Super Admin'
      : (profileData.role || '').toLowerCase() === 'admin'
      ? 'Admin'
      : 'Client';

  const pwChecks = {
    length: passwords.new.length >= 8,
    upper: /[A-Z]/.test(passwords.new),
    lower: /[a-z]/.test(passwords.new),
    number: /[0-9]/.test(passwords.new),
    special: /[^A-Za-z0-9]/.test(passwords.new)
  };

  return (
    <div className="w-full space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        
        {/* LEFT COLUMN: Profile Summary Card */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
            {/* Top Emerald Gradient Banner */}
            <div className="h-28 bg-gradient-to-r from-[#0B4F35] via-[#128C5E] to-[#18754b] w-full relative">
              <span className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-xs ${
                profileData.status === 'active'
                  ? 'bg-emerald-950/40 text-emerald-100 border border-emerald-300/30'
                  : 'bg-red-950/50 text-red-100 border border-red-300/30'
              }`}>
                <FaCircle className={`text-[7px] ${profileData.status === 'active' ? 'text-emerald-300' : 'text-red-400'}`} />
                <span className="capitalize">{profileData.status}</span>
              </span>
            </div>
            
            <div className="px-5 sm:px-6 pb-6 relative -mt-14 text-center">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload} 
                className="hidden" 
                accept="image/*" 
              />
              {/* Profile Avatar */}
              <div className="relative inline-block">
                <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center text-[#128C5E] border-4 border-white shadow-lg mx-auto overflow-hidden">
                  {profileData.photo ? (
                    <img src={API.replace('/api', '') + profileData.photo} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <FaUserCircle className="text-[92px]" />
                  )}
                </div>
                <button 
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-1 right-1 bg-[#18754b] text-white p-2 rounded-full border-2 border-white shadow hover:bg-[#0B4F35] transition-colors cursor-pointer"
                  title="Update Profile Photo"
                >
                  <FaCamera className="text-xs" />
                </button>
              </div>
              
              <h2 className="text-xl font-extrabold text-gray-900 mt-3">{profileData.name || 'User'}</h2>
              <p className="text-xs text-gray-500 mt-0.5 mb-3">{profileData.email}</p>
              
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold px-4 py-1 rounded-full uppercase tracking-wider inline-block mb-5">
                {roleLabel}
              </span>

              {/* Structured Info List */}
              <div className="text-left bg-gray-50/80 border border-gray-100 rounded-xl p-4 space-y-3 mb-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-500 font-medium">
                    <FaShieldAlt className="text-emerald-600" /> Role
                  </span>
                  <span className="font-bold text-gray-800">{roleLabel}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-500 font-medium">
                    <FaCalendarAlt className="text-emerald-600" /> Joined
                  </span>
                  <span className="font-semibold text-gray-700">{profileData.joinedDate || '—'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-500 font-medium">
                    <FaMapMarkerAlt className="text-emerald-600" /> Location
                  </span>
                  <span className="font-semibold text-gray-700 truncate max-w-[150px]">{profileData.location || 'Not specified'}</span>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="w-full py-2.5 border border-emerald-200 text-[#0B4F35] font-bold rounded-xl hover:bg-emerald-50 transition-colors flex items-center justify-center gap-2 text-sm bg-emerald-50/40 cursor-pointer"
              >
                <FaCamera /> Change Profile Photo
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Personal Info & Security Settings */}
        <div className="lg:col-span-8 space-y-5">
          
          {/* Personal Information Form */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
            <div className="px-5 sm:px-7 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-[#18754b]">
                <FaUserCircle className="text-lg" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">Personal Information</h3>
                <p className="text-xs text-gray-500">Update your name, contact details, and location.</p>
              </div>
            </div>
            <form onSubmit={handleProfileUpdate} className="p-5 sm:p-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">Full Name</label>
                  <input 
                    type="text" 
                    value={profileData.name}
                    onChange={e => setProfileData({...profileData, name: e.target.value})}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">Email Address</label>
                  <input 
                    type="email" 
                    value={profileData.email}
                    onChange={e => setProfileData({...profileData, email: e.target.value})}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">Phone Number</label>
                  <input 
                    type="text" 
                    value={profileData.phone}
                    onChange={e => setProfileData({...profileData, phone: e.target.value})}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">Location</label>
                  <input 
                    type="text" 
                    value={profileData.location}
                    onChange={e => setProfileData({...profileData, location: e.target.value})}
                    placeholder="e.g., Mumbai, India"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                  />
                </div>
              </div>
              <div className="pt-5 mt-5 border-t border-gray-100 flex justify-end">
                <button type="submit" className="w-full sm:w-auto justify-center bg-[#18754b] hover:bg-[#0B4F35] text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 text-sm cursor-pointer">
                  <FaSave /> Save Changes
                </button>
              </div>
            </form>
          </div>

          {/* Security / Change Password Form */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
            <div className="px-5 sm:px-7 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-[#18754b]">
                <FaLock className="text-base" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">Security &amp; Password</h3>
                <p className="text-xs text-gray-500">Keep your account secure with a strong password.</p>
              </div>
            </div>
            
            <div className="p-5 sm:p-7 grid grid-cols-1 xl:grid-cols-2 gap-6">
              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">Current Password</label>
                  <div className="relative">
                    <input 
                      type={showCurrentPassword ? "text" : "password"} 
                      value={passwords.current}
                      onChange={e => setPasswords({...passwords, current: e.target.value})}
                      className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                      placeholder="Enter current password"
                      required
                    />
                    <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-emerald-700 cursor-pointer">
                      {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">New Password</label>
                  <div className="relative">
                    <input 
                      type={showNewPassword ? "text" : "password"} 
                      value={passwords.new}
                      onChange={e => setPasswords({...passwords, new: e.target.value})}
                      className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                      placeholder="Enter new password"
                      required
                    />
                    <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-emerald-700 cursor-pointer">
                      {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-bold text-gray-700">Confirm New Password</label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? "text" : "password"} 
                      value={passwords.confirm}
                      onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                      className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-sm font-medium transition-all"
                      placeholder="Confirm new password"
                      required
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-emerald-700 cursor-pointer">
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {passwords.confirm && (
                    <p className={`text-xs font-semibold mt-1 ${passwords.new === passwords.confirm ? 'text-emerald-600' : 'text-red-500'}`}>
                      {passwords.new === passwords.confirm ? '✓ Passwords match' : '✕ Passwords do not match'}
                    </p>
                  )}
                </div>
                <div className="pt-2">
                  <button type="submit" className="bg-[#18754b] hover:bg-[#0B4F35] text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 text-sm w-full sm:w-auto justify-center cursor-pointer">
                    <FaLock /> Update Password
                  </button>
                </div>
              </form>

              {/* Live Password Requirements */}
              <div className="bg-emerald-50/60 rounded-xl p-5 border border-emerald-100 flex flex-col justify-center">
                <div className="flex items-center gap-2 font-bold text-[#0B4F35] text-sm mb-3.5">
                  <FaShieldAlt className="text-base text-[#18754b]" /> Password Requirements
                </div>
                <ul className="space-y-2.5">
                  {[
                    { ok: pwChecks.length, text: 'At least 8 characters' },
                    { ok: pwChecks.upper, text: 'One uppercase letter (A-Z)' },
                    { ok: pwChecks.lower, text: 'One lowercase letter (a-z)' },
                    { ok: pwChecks.number, text: 'One number (0-9)' },
                    { ok: pwChecks.special, text: 'One special character (!@#$%)' }
                  ].map((item) => (
                    <li key={item.text} className={`flex items-center gap-2.5 text-xs sm:text-sm font-medium transition-colors ${item.ok ? 'text-emerald-700' : 'text-gray-500'}`}>
                      <FaCheckCircle className={item.ok ? 'text-emerald-600' : 'text-gray-300'} />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
