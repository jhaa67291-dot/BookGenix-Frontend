import React, { useState, useEffect } from 'react';
import { FaUsers, FaPlus, FaSearch, FaTimes, FaEdit, FaTrash, FaPowerOff, FaSignInAlt, FaEllipsisH, FaCopy, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API } from '../../config';

export default function Clients({ mode = 'client' }) {
  const currentRole = (sessionStorage.getItem('adminRole') || localStorage.getItem('adminRole') || 'admin').toLowerCase();
  const isSuperAdmin = currentRole === 'superadmin';
  const effectiveMode = isSuperAdmin ? mode : 'client';
  const isAdminMode = effectiveMode === 'admin';

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    confirmPassword: '',
    company: '',
    clientType: 'Publisher',
    contactPerson: '',
    country: 'India',
    panNumber: '',
    address: '',
    clientId: '',
    createdAt: '',
    status: 'active',
    role: effectiveMode
  });

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken')}` }
  });

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    const handleOutsideClick = () => setOpenMenuId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/admin/users`, getAuthHeader());
      if (res.data.success) {
        setClients(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      username: '',
      password: '',
      confirmPassword: '',
      company: '',
      clientType: 'Publisher',
      contactPerson: '',
      country: 'India',
      panNumber: '',
      address: '',
      clientId: '',
      createdAt: '',
      status: 'active',
      role: effectiveMode
    });
    setShowModal(true);
  };

  const openEditModal = (client) => {
    setIsEditing(true);
    setCurrentId(client._id);
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      username: client.username || '',
      password: '',
      confirmPassword: '',
      company: client.company || '',
      clientType: client.clientType || 'Individual',
      contactPerson: client.contactPerson || client.name || '',
      country: client.country || '',
      panNumber: client.panNumber || '',
      address: client.address || '',
      clientId: client.clientId || '',
      createdAt: client.createdAt || '',
      status: client.status || 'active',
      role: client.role
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isAdminMode && (!isEditing || formData.password) && formData.password !== formData.confirmPassword) {
      toast.error('Password and Confirm Password do not match');
      return;
    }

    try {
      const payload = isAdminMode
        ? {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          username: formData.username,
          role: formData.role,
          ...(formData.password ? { password: formData.password } : {})
        }
        : {
          clientType: formData.clientType,
          company: formData.company,
          contactPerson: formData.contactPerson,
          name: formData.contactPerson || formData.company,
          phone: formData.phone,
          email: formData.email,
          country: formData.country,
          panNumber: formData.panNumber,
          address: formData.address,
          status: formData.status,
          role: 'client',
          ...(isEditing && formData.password ? { password: formData.password } : {})
        };

      if (isEditing) {
        // Update user
        const res = await axios.put(`${API}/admin/users/${currentId}`, payload, getAuthHeader());
        if (res.data.success) {
          toast.success(isAdminMode ? 'Admin updated successfully' : 'Client updated successfully');
          fetchClients();
          closeModal();
        }
      } else {
        // Create user via protected hierarchy endpoint
        const res = await axios.post(`${API}/admin/users`, payload, getAuthHeader());
        if (res.data.success) {
          toast.success(isAdminMode ? 'Admin created successfully' : 'Client created successfully');
          fetchClients();
          closeModal();
          if (!isAdminMode && res.data.data) {
            setCreatedCredentials(res.data.data);
          }
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const res = await axios.delete(`${API}/admin/users/${id}`, getAuthHeader());
        if (res.data.success) {
          toast.success('User deleted successfully');
          setClients(clients.filter(c => c._id !== id));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await axios.patch(`${API}/admin/users/${id}/status`, {}, getAuthHeader());
      if (res.data.success) {
        toast.success(res.data.message);
        setClients(clients.map(c => c._id === id ? { ...c, status: res.data.data.status } : c));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleImpersonate = async (id) => {
    try {
      const res = await axios.get(`${API}/admin/users/${id}/impersonate`, getAuthHeader());
      if (res.data.success) {
        toast.success(`Logging in as ${res.data.message.split(' ')[1]}...`);
        const token = res.data.token;
        const role = res.data.role;
        // Open new tab with auto-login URL
        window.open(`/auto-login?token=${token}&role=${role}`, '_blank');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to impersonate user');
    }
  };

  const filteredClients = clients.filter(client =>
    client.role === effectiveMode &&
    (client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="w-full space-y-4 relative">

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm">

        {/* Section Label and Toolbar */}
        <div className="border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3">

          <div className="flex items-center">
            <span className="text-sm font-bold text-emerald-700 border-b-2 border-emerald-600 pb-1">
              {isAdminMode ? 'Admins' : 'Clients'}
            </span>
          </div>

          {/* Search Bar & Add Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm transition-all shadow-sm"
              />
            </div>
            <button onClick={openCreateModal} className="w-full sm:w-auto justify-center bg-[#18754b] hover:bg-[#0B4F35] text-white font-semibold py-2 px-4 rounded-xl transition-all shadow-sm flex items-center gap-2 text-sm cursor-pointer shrink-0">
              <FaPlus /> {isAdminMode ? 'Add New Admin' : 'Add New Client'}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto md:overflow-visible">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-gray-50/80 text-gray-600 font-semibold">
              <tr>
                <th className="px-6 py-4">User Info</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined On</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500">Loading users...</td>
                </tr>
              ) : filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500">
                    {searchTerm ? 'No users found matching your search.' : 'No users found.'}
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold overflow-hidden">
                          {client.profilePhoto ? (
                            <img src={API.replace('/api', '') + client.profilePhoto} alt={client.name} className="w-full h-full object-cover" />
                          ) : (
                            client.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-bold text-gray-900">{client.company || client.name}</p>
                            {client.clientId && (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                {client.clientId}
                              </span>
                            )}
                            {client.clientType && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                                {client.clientType}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {client.contactPerson && client.company ? `${client.contactPerson} · ` : ''}{client.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-md text-xs font-bold shadow-sm inline-block ${client.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : client.status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                      >
                        {client.status?.toUpperCase() || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800">{new Date(client.createdAt).toLocaleDateString()}</span>
                        <span className="text-xs text-gray-400">{new Date(client.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === client._id ? null : client._id);
                        }}
                        className="p-2 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
                        title="Actions"
                      >
                        <FaEllipsisH />
                      </button>

                      {openMenuId === client._id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-6 top-12 z-50 w-44 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 text-left"
                        >
                          {(client.role === 'client' || (isSuperAdmin && client.role === 'admin')) && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                handleImpersonate(client._id);
                              }}
                              className="w-full px-4 py-2 text-xs font-semibold text-purple-600 hover:bg-purple-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                            >
                              <FaSignInAlt /> Login as User
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleToggleStatus(client._id);
                            }}
                            className={`w-full px-4 py-2 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${client.status === 'active'
                              ? 'text-orange-600 hover:bg-orange-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                          >
                            <FaPowerOff /> {client.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              openEditModal(client);
                            }}
                            className="w-full px-4 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <FaEdit /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleDelete(client._id);
                            }}
                            className="w-full px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <FaTrash /> Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className={`bg-white rounded-2xl shadow-2xl w-full ${isAdminMode ? 'max-w-lg' : 'max-w-2xl'} overflow-hidden flex flex-col max-h-[92vh]`}>
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="font-bold text-lg text-gray-900">
                {isEditing
                  ? (isAdminMode ? 'Edit Admin' : 'Edit Client')
                  : (isAdminMode ? 'Add New Admin' : 'Add New Client')}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
                <FaTimes size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
              {isAdminMode ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Full Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter full name"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Email Address <span className="text-red-500">*</span></label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter email address"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Mobile Number <span className="text-red-500">*</span></label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g., +91 98765 43210"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      required={!isEditing}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Username <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={e => setFormData({ ...formData, username: e.target.value })}
                      placeholder="Enter username"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      required={!isEditing}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">
                      Password {!isEditing && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                      placeholder={isEditing ? 'Leave blank to keep current' : 'Enter password'}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      required={!isEditing}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">
                      Confirm Password {!isEditing && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                      placeholder={isEditing ? 'Confirm new password' : 'Confirm password'}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      required={!isEditing || Boolean(formData.password)}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Section 1: Client Organization & Contact Details */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 border-b border-emerald-100 pb-1.5">
                      Client Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Client Type <span className="text-red-500">*</span></label>
                        <select
                          value={formData.clientType}
                          onChange={e => setFormData({ ...formData, clientType: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white"
                          required
                        >
                          <option value="Publisher">Publisher</option>
                          <option value="Author">Author</option>
                          <option value="Individual">Individual</option>
                          <option value="Institution">Institution</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Client / Company Name <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          value={formData.company}
                          onChange={e => setFormData({ ...formData, company: e.target.value })}
                          placeholder="e.g., Horizon Publishing House"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Contact Person Name <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          value={formData.contactPerson}
                          onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                          placeholder="e.g., Aarav Mehta"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Mobile Number <span className="text-red-500">*</span></label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={e => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="e.g., +91 98765 43210"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Email Address <span className="text-red-500">*</span></label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          placeholder="client@company.com"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Country <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          value={formData.country}
                          onChange={e => setFormData({ ...formData, country: e.target.value })}
                          placeholder="e.g., India, United States"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Tax, Address & Status */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 border-b border-emerald-100 pb-1.5">
                      KYC, Address &amp; Status
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">PAN Number</label>
                        <input
                          type="text"
                          value={formData.panNumber}
                          onChange={e => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                          placeholder="e.g., ABCDE1234F"
                          maxLength={10}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm uppercase font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-gray-700">Account Status <span className="text-red-500">*</span></label>
                        <select
                          value={formData.status}
                          onChange={e => setFormData({ ...formData, status: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white"
                        >
                          <option value="active">Active</option>
                          <option value="pending">Pending</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-sm font-bold text-gray-700">Full Address</label>
                        <textarea
                          rows={2}
                          value={formData.address}
                          onChange={e => setFormData({ ...formData, address: e.target.value })}
                          placeholder="Street, City, State, PIN / Postal Code"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Auto-generated by System */}
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4 space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B4F35]">
                      Auto-Generated by System
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="bg-white rounded-lg px-3 py-2 border border-emerald-100">
                        <span className="block text-[10px] font-bold uppercase text-gray-400">Client ID</span>
                        <span className="font-mono font-bold text-gray-800">
                          {isEditing && formData.clientId ? formData.clientId : 'Auto (CLT-YYYY-XXXX)'}
                        </span>
                      </div>
                      <div className="bg-white rounded-lg px-3 py-2 border border-emerald-100">
                        <span className="block text-[10px] font-bold uppercase text-gray-400">Registration Date</span>
                        <span className="font-semibold text-gray-800">
                          {isEditing && formData.createdAt
                            ? new Date(formData.createdAt).toLocaleDateString()
                            : new Date().toLocaleDateString()}
                        </span>
                      </div>
                      <div className="bg-white rounded-lg px-3 py-2 border border-emerald-100">
                        <span className="block text-[10px] font-bold uppercase text-gray-400">Login Credentials</span>
                        <span className="font-semibold text-emerald-700">
                          {isEditing && formData.username ? formData.username : 'Auto Username & Password'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isAdminMode && formData.confirmPassword && (
                <p className={`text-xs font-semibold ${formData.password === formData.confirmPassword ? 'text-emerald-600' : 'text-red-500'}`}>
                  {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✕ Passwords do not match'}
                </p>
              )}

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-[#18754b] hover:bg-[#0B4F35] rounded-xl shadow-md transition-all cursor-pointer">
                  {isEditing ? 'Save Changes' : (isAdminMode ? 'Create Admin' : 'Create Client')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Auto-Generated Client Credentials Modal */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-emerald-100">
            <div className="bg-gradient-to-r from-[#0B4F35] to-[#18754b] px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FaCheckCircle className="text-emerald-300 text-xl" />
                <div>
                  <h3 className="font-bold text-base">Client Account Created</h3>
                  <p className="text-[11px] text-emerald-100">System-generated ID &amp; login credentials</p>
                </div>
              </div>
              <button onClick={() => setCreatedCredentials(null)} className="text-white/80 hover:text-white cursor-pointer">
                <FaTimes />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200/80">
                  <span className="block text-[10px] font-bold uppercase text-gray-400">Client ID</span>
                  <span className="font-mono font-bold text-gray-900">{createdCredentials.clientId}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200/80">
                  <span className="block text-[10px] font-bold uppercase text-gray-400">Registration Date</span>
                  <span className="font-semibold text-gray-900">
                    {new Date(createdCredentials.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200 space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-500">Email (Login):</span>
                  <span className="font-mono text-xs font-bold text-gray-900 break-all">{createdCredentials.email}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-500">Username:</span>
                  <span className="font-mono text-xs font-bold text-gray-900">{createdCredentials.username}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-500">Password:</span>
                  <span className="font-mono text-xs font-bold text-emerald-700">{createdCredentials.password}</span>
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const text = `Client ID: ${createdCredentials.clientId}\nEmail: ${createdCredentials.email}\nUsername: ${createdCredentials.username}\nPassword: ${createdCredentials.password}`;
                    navigator.clipboard?.writeText(text);
                    toast.success('Credentials copied!');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaCopy /> Copy Credentials
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedCredentials(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
