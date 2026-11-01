import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiUser, FiList, FiHeart, FiSettings, FiCamera, FiLock } from 'react-icons/fi';
import useAuthStore from '../store/authStore';
import { listingsAPI, authAPI, uploadAPI } from '../api';
import ListingCard from '../components/listings/ListingCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'my';

  const [myListings, setMyListings] = useState([]);
  const [savedListings, setSavedListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(false);

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    region: user?.region || '',
    city: user?.city || '',
  });

  // Password state
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (activeTab === 'my') {
      fetchMyListings();
    } else if (activeTab === 'saved') {
      fetchSavedListings();
    }
  }, [activeTab]);

  const fetchMyListings = async () => {
    setLoadingListings(true);
    try {
      const { data } = await listingsAPI.getMy();
      setMyListings(data.listings || []);
    } catch {
      toast.error('E\'lonlarni yuklab bo\'lmadi');
    } finally {
      setLoadingListings(false);
    }
  };

  const fetchSavedListings = async () => {
    setLoadingListings(true);
    try {
      const { data } = await listingsAPI.getSaved();
      setSavedListings(data.listings || []);
    } catch {
      toast.error('Saqlangan e\'lonlarni yuklab bo\'lmadi');
    } finally {
      setLoadingListings(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await authAPI.updateProfile(profileForm);
      updateUser(data.user);
      toast.success('Profil muvaffaqiyatli saqlandi');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Yangi parollar mos kelmadi');
      return;
    }
    setSavingPass(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Parol o\'zgartirildi');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Parolni o\'zgartirib bo\'lmadi');
    } finally {
      setSavingPass(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('images', file);

    setUploadingAvatar(true);
    try {
      const res = await uploadAPI.uploadImages(data);
      const newAvatarUrl = res.data.images[0]?.url;
      if (newAvatarUrl) {
        const updateRes = await authAPI.updateProfile({ avatar: newAvatarUrl });
        updateUser(updateRes.data.user);
        toast.success('Rasm yuklandi');
      }
    } catch {
      toast.error('Avatar yuklanmadi');
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="py-10 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="page-container">
        {/* User Header */}
        <div className="card p-6 mb-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-tr from-primary-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold shadow-md">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase()
              )}
            </div>
            <label className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white">
              <FiCamera className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-semibold">O'zgartirish</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="hidden"
              />
            </label>
          </div>

          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
              {user?.name}
              {user?.role === 'admin' && (
                <span className="text-xs bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">
                  ADMIN
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{user?.email}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400 justify-center sm:justify-start">
              <span>📍 {user?.region || 'O\'zbekiston'}, {user?.city || 'Viloyat'}</span>
              <span>📞 {user?.phone || 'Telefon kiritilmagan'}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 mb-8 overflow-x-auto gap-4">
          <button
            onClick={() => setSearchParams({ tab: 'my' })}
            className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'my'
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FiList className="w-4 h-4" />
            {t('profile.myListings')} ({myListings.length})
          </button>

          <button
            onClick={() => setSearchParams({ tab: 'saved' })}
            className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'saved'
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FiHeart className="w-4 h-4" />
            {t('profile.savedListings')} ({savedListings.length})
          </button>

          <button
            onClick={() => setSearchParams({ tab: 'settings' })}
            className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FiSettings className="w-4 h-4" />
            {t('profile.settings')}
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'my' && (
          <div>
            {loadingListings ? (
              <div className="flex justify-center py-16"><LoadingSpinner /></div>
            ) : myListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {myListings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-4xl mb-3">📦</p>
                <h3 className="font-bold text-gray-800 dark:text-gray-200">Hali hech qanday e'lon bermagansiz</h3>
              </div>
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          <div>
            {loadingListings ? (
              <div className="flex justify-center py-16"><LoadingSpinner /></div>
            ) : savedListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {savedListings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-4xl mb-3">❤️</p>
                <h3 className="font-bold text-gray-800 dark:text-gray-200">Saqlangan e'lonlar mavjud emas</h3>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Edit Profile Info */}
            <div className="card p-6">
              <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                <FiUser /> {t('profile.editProfile')}
              </h3>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div>
                  <label className="label">{t('auth.name')}</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">{t('auth.phone')}</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Viloyat</label>
                    <input
                      type="text"
                      value={profileForm.region}
                      onChange={(e) => setProfileForm({ ...profileForm, region: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label">Shahar / Tuman</label>
                    <input
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <button type="submit" disabled={savingProfile} className="btn-primary w-full py-2.5">
                  {savingProfile ? t('common.loading') : t('common.save')}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div className="card p-6">
              <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                <FiLock /> {t('profile.changePassword')}
              </h3>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="label">Joriy parol</label>
                  <input
                    type="password"
                    required
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Yangi parol</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Yangi parolni tasdiqlang</label>
                  <input
                    type="password"
                    required
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    className="input-field"
                  />
                </div>
                <button type="submit" disabled={savingPass} className="btn-primary w-full py-2.5">
                  {savingPass ? t('common.loading') : 'Parolni yangilash'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
