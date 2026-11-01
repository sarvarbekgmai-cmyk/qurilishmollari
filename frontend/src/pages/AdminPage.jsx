import { useState, useEffect } from 'react';
import { FiUsers, FiLayers, FiAlertTriangle, FiCheck, FiTrash2, FiSlash, FiSearch } from 'react-icons/fi';
import { adminAPI } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('listings');
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchStats();
    if (activeTab === 'listings') {
      fetchListings();
    } else if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const { data } = await adminAPI.getStats();
      setStats(data.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getUsers({ search });
      setUsers(data.users || []);
    } catch {
      toast.error('Foydalanuvchilarni yuklab bo\'lmadi');
    } finally {
      setLoading(false);
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getListings({ search });
      setListings(data.listings || []);
    } catch {
      toast.error('E\'lonlarni yuklab bo\'lmadi');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId) => {
    try {
      const { data } = await adminAPI.toggleBlock(userId);
      toast.success(data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Rostdan ham ushbu e\'lonni o\'chirmoqchimisiz?')) return;
    try {
      await adminAPI.deleteListing(listingId);
      toast.success('E\'lon o\'chirildi');
      fetchListings();
      fetchStats();
    } catch {
      toast.error('Xatolik');
    }
  };

  const handleUpdateStatus = async (listingId, status) => {
    try {
      await adminAPI.updateListingStatus(listingId, status);
      toast.success('Status o\'zgartirildi');
      fetchListings();
    } catch {
      toast.error('Xatolik');
    }
  };

  return (
    <div className="py-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="page-container">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">
          Admin Nazorat Paneli 🛡️
        </h1>

        {/* Top KPI Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="card p-5">
              <span className="text-xs text-gray-500 font-semibold uppercase">Jami foydalanuvchilar</span>
              <p className="text-2xl font-bold text-primary-600 mt-1">{stats.totalUsers}</p>
            </div>
            <div className="card p-5">
              <span className="text-xs text-gray-500 font-semibold uppercase">Jami e'lonlar</span>
              <p className="text-2xl font-bold text-accent-500 mt-1">{stats.totalListings}</p>
            </div>
            <div className="card p-5">
              <span className="text-xs text-gray-500 font-semibold uppercase">Faol e'lonlar</span>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.activeListings}</p>
            </div>
            <div className="card p-5">
              <span className="text-xs text-gray-500 font-semibold uppercase">Bloklanganlar</span>
              <p className="text-2xl font-bold text-rose-600 mt-1">{stats.blockedUsers}</p>
            </div>
          </div>
        )}

        {/* Tab switch */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6 gap-4">
          <button
            onClick={() => setActiveTab('listings')}
            className={`pb-3 font-semibold text-sm flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'listings'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FiLayers /> E'lonlar moderatsiyasi
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 font-semibold text-sm flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'users'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FiUsers /> Foydalanuvchilar nazorati
          </button>
        </div>

        {/* Search */}
        <div className="mb-6 flex gap-2 max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (activeTab === 'listings' ? fetchListings() : fetchUsers())}
            placeholder="Qidirish..."
            className="input-field text-sm"
          />
          <button
            onClick={() => (activeTab === 'listings' ? fetchListings() : fetchUsers())}
            className="btn-primary py-2 px-4"
          >
            <FiSearch />
          </button>
        </div>

        {/* Tab 1: Listings Table */}
        {activeTab === 'listings' && (
          <div className="card overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 text-xs uppercase text-gray-400 font-semibold border-b border-gray-100 dark:border-gray-800">
                    <tr>
                      <th className="p-4">E'lon</th>
                      <th className="p-4">Muallif</th>
                      <th className="p-4">Turi / Narxi</th>
                      <th className="p-4">Sana</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {listings.map((l) => (
                      <tr key={l._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                        <td className="p-4 font-semibold text-gray-900 dark:text-white max-w-xs truncate">
                          {l.title}
                        </td>
                        <td className="p-4 text-xs">{l.owner?.name || 'Noma\'lum'}</td>
                        <td className="p-4 text-xs">
                          {l.dealType === 'bepul' ? '🎁 Bepul' : `${l.price || 0} so'm`}
                        </td>
                        <td className="p-4 text-xs text-gray-400">
                          {l.createdAt ? format(new Date(l.createdAt), 'dd.MM.yyyy') : ''}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            l.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}>
                            {l.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => handleUpdateStatus(l._id, l.status === 'active' ? 'hidden' : 'active')}
                            className="btn-secondary py-1 px-2.5 text-xs"
                          >
                            {l.status === 'active' ? 'Yashirish' : 'Faollashtirish'}
                          </button>
                          <button
                            onClick={() => handleDeleteListing(l._id)}
                            className="btn-danger py-1 px-2.5 text-xs"
                          >
                            <FiTrash2 className="inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Users Table */}
        {activeTab === 'users' && (
          <div className="card overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 text-xs uppercase text-gray-400 font-semibold border-b border-gray-100 dark:border-gray-800">
                    <tr>
                      <th className="p-4">Foydalanuvchi</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Telefon</th>
                      <th className="p-4">Roli</th>
                      <th className="p-4">Holati</th>
                      <th className="p-4 text-right">Amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                        <td className="p-4 font-semibold text-gray-900 dark:text-white">
                          {u.name}
                        </td>
                        <td className="p-4 text-xs">{u.email}</td>
                        <td className="p-4 text-xs">{u.phone || '—'}</td>
                        <td className="p-4 text-xs font-semibold uppercase">{u.role}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            u.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                          }`}>
                            {u.isBlocked ? 'Bloklangan' : 'Faol'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleToggleBlock(u._id)}
                              className={`py-1 px-3 text-xs rounded-xl font-medium transition-colors ${
                                u.isBlocked
                                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                  : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                              }`}
                            >
                              {u.isBlocked ? 'Ochish' : 'Bloklash'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
