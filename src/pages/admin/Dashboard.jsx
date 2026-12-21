import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import { FaUsers, FaBook, FaUserCheck, FaCheckCircle, FaFileAlt, FaPalette, FaUserShield } from 'react-icons/fa';
import { API } from '../../config';

export default function Dashboard() {
  const currentRole = (sessionStorage.getItem('adminRole') || localStorage.getItem('adminRole') || 'client').toLowerCase();
  const basePath = currentRole === 'superadmin' ? '/superadmin' : currentRole === 'admin' ? '/admin' : '/client';
  const roleDisplay = currentRole === 'superadmin' ? 'Super Admin' : currentRole === 'admin' ? 'Admin' : 'Client';

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [recentClients, setRecentClients] = useState([]);
  const [recentBooks, setRecentBooks] = useState([]);
  const [adminProfile, setAdminProfile] = useState(null);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const token = sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken');
        const [res, profileRes] = await Promise.all([
          axios.get(`${API}/admin/dashboard-stats`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          currentRole === 'admin'
            ? axios.get(`${API}/admin/profile`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
            : Promise.resolve(null)
        ]);
        if (res.data.success) {
          const d = res.data.data;
          setStats(d.stats || {});
          setMonthlyTrend(d.monthlyTrend || []);
          setRecentClients(d.recentClients || []);
          setRecentBooks(d.recentBooks || []);
        }
        if (profileRes?.data?.success) {
          setAdminProfile(profileRes.data.data);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const cards = currentRole === 'superadmin'
    ? [
        {
          label: 'Total Admins',
          value: stats.totalAdmins ?? 0,
          sub: 'Platform administrators',
          icon: <FaUserShield className="text-xl" />,
          iconBg: 'bg-purple-50 text-purple-600',
          accent: 'border-t-purple-500'
        },
        {
          label: 'Total Clients',
          value: stats.totalClients ?? 0,
          sub: 'Registered client accounts',
          icon: <FaUsers className="text-xl" />,
          iconBg: 'bg-blue-50 text-blue-600',
          accent: 'border-t-blue-500'
        },
        {
          label: 'Active Clients',
          value: stats.activeClients ?? 0,
          sub: 'Currently active',
          icon: <FaUserCheck className="text-xl" />,
          iconBg: 'bg-emerald-50 text-emerald-600',
          accent: 'border-t-emerald-500'
        },
        {
          label: 'Total Books Generated',
          value: stats.totalBooks ?? 0,
          sub: `${stats.completedBooks ?? 0} completed`,
          icon: <FaBook className="text-xl" />,
          iconBg: 'bg-indigo-50 text-indigo-600',
          accent: 'border-t-indigo-500'
        }
      ]
    : currentRole === 'admin'
    ? [
        {
          label: 'Total Clients',
          value: stats.totalClients ?? 0,
          sub: 'Your managed clients',
          icon: <FaUsers className="text-xl" />,
          iconBg: 'bg-blue-50 text-blue-600',
          accent: 'border-t-blue-500'
        },
        {
          label: 'Active Clients',
          value: stats.activeClients ?? 0,
          sub: 'Currently active',
          icon: <FaUserCheck className="text-xl" />,
          iconBg: 'bg-emerald-50 text-emerald-600',
          accent: 'border-t-emerald-500'
        },
        {
          label: 'Total Books Generated',
          value: stats.totalBooks ?? 0,
          sub: 'Across platform',
          icon: <FaBook className="text-xl" />,
          iconBg: 'bg-indigo-50 text-indigo-600',
          accent: 'border-t-indigo-500'
        },
        {
          label: 'Completed Books',
          value: stats.completedBooks ?? 0,
          sub: `${stats.draftBooks ?? 0} in draft`,
          icon: <FaCheckCircle className="text-xl" />,
          iconBg: 'bg-orange-50 text-orange-500',
          accent: 'border-t-orange-500'
        }
      ]
    : [
        {
          label: 'Total Books',
          value: stats.totalBooks ?? 0,
          sub: 'In your library',
          icon: <FaBook className="text-xl" />,
          iconBg: 'bg-indigo-50 text-indigo-600',
          accent: 'border-t-indigo-500'
        },
        {
          label: 'Completed Books',
          value: stats.completedBooks ?? 0,
          sub: 'Ready for PDF download',
          icon: <FaCheckCircle className="text-xl" />,
          iconBg: 'bg-emerald-50 text-emerald-600',
          accent: 'border-t-emerald-500'
        },
        {
          label: 'Draft Books',
          value: stats.draftBooks ?? 0,
          sub: 'Work in progress',
          icon: <FaFileAlt className="text-xl" />,
          iconBg: 'bg-orange-50 text-orange-500',
          accent: 'border-t-orange-500'
        },
        {
          label: 'Book Templates',
          value: stats.totalTemplates ?? 5,
          sub: 'Available themes',
          icon: <FaPalette className="text-xl" />,
          iconBg: 'bg-blue-50 text-blue-600',
          accent: 'border-t-blue-500'
        }
      ];

  const recentActivity = [
    ...recentBooks.map((b) => ({
      id: `book-${b._id}`,
      title: b.status === 'completed' ? 'Book generated' : 'Book draft saved',
      desc: `${b.title} by ${b.author}`,
      time: new Date(b.createdAt).toLocaleDateString(),
      icon: <FaBook className="text-emerald-500" />,
      bg: 'bg-emerald-100'
    })),
    ...recentClients.map((u) => ({
      id: `user-${u._id}`,
      title: u.role === 'admin' ? 'Admin account added' : 'Client registered',
      desc: `${u.name} (${u.email})`,
      time: new Date(u.createdAt).toLocaleDateString(),
      icon: <FaUsers className="text-blue-500" />,
      bg: 'bg-blue-100'
    }))
  ].slice(0, 5);

  return (
    <div className="w-full space-y-5">
      {/* Admin Account Identity Card */}
      {currentRole === 'admin' && adminProfile && (
        <div className="bg-gradient-to-r from-[#0B4F35] via-[#0E5E40] to-[#18754b] rounded-2xl p-4 sm:p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-xl font-black text-white shrink-0 overflow-hidden shadow-inner">
              {adminProfile.profilePhoto ? (
                <img src={API.replace('/api', '') + adminProfile.profilePhoto} alt={adminProfile.name} className="w-full h-full object-cover" />
              ) : (
                (adminProfile.name || 'A').charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight truncate">{adminProfile.name}</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                  Admin Workspace
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-emerald-100/90">
                <span>{adminProfile.email}</span>
                {adminProfile.phone && <span>{adminProfile.phone}</span>}
                {adminProfile.username && <span>@{adminProfile.username}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`${basePath}/clients`}
              className="px-3.5 py-2 rounded-xl bg-white text-[#0B4F35] hover:bg-emerald-50 text-xs font-extrabold shadow-sm transition-colors"
            >
              Manage Clients
            </Link>
            <Link
              to={`${basePath}/profile`}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold transition-colors"
            >
              Profile
            </Link>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`group relative overflow-hidden bg-white rounded-2xl p-5 border border-gray-200/80 border-t-4 ${card.accent} shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.iconBg} ring-4 ring-gray-50 group-hover:scale-105 transition-transform duration-300`}>
                {card.icon}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{card.label}</p>
              <h3 className="text-3xl font-extrabold text-gray-900 mt-1 tracking-tight tabular-nums">
                {loading ? '...' : card.value}
              </h3>
              <p className="text-xs font-medium text-gray-500 mt-1.5">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">Book Generation Trend</h2>
            <p className="text-xs text-gray-500 mt-0.5">Monthly book creation activity across your platform</p>
          </div>
          <div className="bg-emerald-50/70 border border-emerald-200/70 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#0B4F35]">
            Last 9 Months
          </div>
        </div>

        <div className="h-56 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrend} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBooks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 500 }} dy={10} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 500 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  color: '#fff',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.25)',
                  fontSize: '12px',
                  fontWeight: 600
                }}
                itemStyle={{ color: '#34d399' }}
                labelStyle={{ color: '#cbd5e1', marginBottom: '2px' }}
              />
              <Area type="monotone" dataKey="books" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#colorBooks)" activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Grid: Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Left Table: Recent Users (SuperAdmin/Admin) OR Recent Books (Client) */}
        {currentRole === 'client' ? (
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Recent Books</h2>
              <Link to={`${basePath}/library`} className="text-sm font-semibold text-emerald-600 hover:underline">View All</Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50/80 text-gray-600 font-semibold">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">#</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 rounded-r-lg">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentBooks.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-4 py-6 text-center text-gray-400">No books generated yet.</td>
                    </tr>
                  ) : (
                    recentBooks.map((book, idx) => (
                      <tr key={book._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-4 text-gray-500">{idx + 1}</td>
                        <td className="px-4 py-4 font-semibold text-gray-900">{book.title}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2.5 py-1 rounded-md text-xs font-bold capitalize ${
                            book.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                          }`}>
                            {book.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-gray-500">{new Date(book.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                {currentRole === 'superadmin' ? 'Recent Admins & Clients' : 'Recent Clients'}
              </h2>
              <Link
                to={currentRole === 'superadmin' ? `${basePath}/admins` : `${basePath}/clients`}
                className="text-sm font-semibold text-emerald-600 hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50/80 text-gray-600 font-semibold">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">#</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 rounded-r-lg">Joined On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentClients.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-4 py-6 text-center text-gray-400">No users found yet.</td>
                    </tr>
                  ) : (
                    recentClients.map((client, idx) => (
                      <tr key={client._id} className="hover:bg-emerald-50/30 transition-colors">
                        <td className="px-4 py-3.5 text-gray-400 font-medium">{idx + 1}</td>
                        <td className="px-4 py-3.5 font-semibold text-gray-900">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-emerald-100 text-[#0B4F35] text-xs font-bold flex items-center justify-center shrink-0">
                              {(client.name || 'U').charAt(0).toUpperCase()}
                            </span>
                            <span>{client.name}</span>
                            <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-bold">{client.role}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                            client.status === 'active' ? 'bg-emerald-100/80 text-emerald-700' : 'bg-red-100 text-red-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${client.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                            {client.status || 'active'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-gray-500">{new Date(client.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
          </div>

          <div className="space-y-6">
            {recentActivity.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No recent activity yet.</p>
            ) : (
              recentActivity.map((act) => (
                <div key={act.id} className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${act.bg}`}>
                    {act.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-gray-900 text-sm">{act.title}</h4>
                      <span className="text-xs text-gray-400">{act.time}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{act.desc}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
