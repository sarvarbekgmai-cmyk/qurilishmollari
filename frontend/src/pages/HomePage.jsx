import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiSearch, FiArrowRight, FiGift, FiDollarSign, FiRefreshCw, FiTrendingUp } from 'react-icons/fi';
import ListingCard from '../components/listings/ListingCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { listingsAPI } from '../api';

const CATEGORIES = [
  { key: 'gisht', icon: '🧱', color: 'from-red-400 to-orange-400' },
  { key: 'kafel', icon: '🪟', color: 'from-blue-400 to-cyan-400' },
  { key: 'sement', icon: '⬜', color: 'from-gray-400 to-gray-500' },
  { key: 'bo\'yoq', icon: '🎨', color: 'from-purple-400 to-pink-400' },
  { key: 'yog\'och', icon: '🪵', color: 'from-amber-400 to-yellow-400' },
  { key: 'eshik', icon: '🚪', color: 'from-indigo-400 to-blue-400' },
  { key: 'santexnika', icon: '🚿', color: 'from-teal-400 to-emerald-400' },
  { key: 'elektr', icon: '⚡', color: 'from-yellow-400 to-orange-400' },
];

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [latestListings, setLatestListings] = useState([]);
  const [freeListings, setFreeListings] = useState([]);
  const [stats, setStats] = useState({ total: 0, bepul: 0, sotiladi: 0, ayirboshlash: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [latestRes, freeRes, statsRes] = await Promise.all([
        listingsAPI.getAll({ limit: 8, sort: '-createdAt' }),
        listingsAPI.getAll({ limit: 4, dealType: 'bepul', sort: '-createdAt' }),
        listingsAPI.getStats(),
      ]);
      setLatestListings(latestRes.data.listings || []);
      setFreeListings(freeRes.data.listings || []);
      setStats(statsRes.data.stats || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/listings?search=${encodeURIComponent(search)}`);
    } else {
      navigate('/listings');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-accent-500 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/4" />
          <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-white rounded-full -translate-y-1/2" />
        </div>

        <div className="page-container relative z-10 py-20 md:py-28 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-6 animate-fade-in">
              <span className="text-yellow-300">✨</span>
              Qurilish materiallarini ulashing
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold mb-5 leading-tight animate-slide-up">
              {t('hero.title')}{' '}
              <span className="text-yellow-300">{t('hero.titleHighlight')}</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto animate-fade-in">
              {t('hero.subtitle')}
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto animate-slide-up">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('hero.searchPlaceholder')}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-900 text-base focus:outline-none focus:ring-4 focus:ring-white/30 shadow-lg"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 bg-accent-500 hover:bg-accent-600 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {t('hero.searchBtn')}
                <FiArrowRight className="w-5 h-5" />
              </button>
            </form>

            {/* Quick Category Links */}
            <div className="flex flex-wrap justify-center gap-2 mt-8">
              {['gisht', 'kafel', 'bo\'yoq', 'yog\'och', 'eshik'].map(cat => (
                <Link
                  key={cat}
                  to={`/listings?category=${cat}`}
                  className="px-4 py-1.5 bg-white/20 hover:bg-white/30 rounded-full text-sm font-medium transition-all backdrop-blur-sm"
                >
                  {t(`categories.${cat}`)}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 30C1200 60 960 0 720 30C480 60 240 0 0 30L0 60Z" className="fill-gray-50 dark:fill-gray-950" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-gray-50 dark:bg-gray-950">
        <div className="page-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: FiTrendingUp, value: stats.total, label: t('hero.stats.listings'), color: 'text-primary-600 dark:text-primary-400', bg: 'bg-primary-50 dark:bg-primary-950' },
              { icon: FiGift, value: stats.bepul, label: t('hero.stats.free'), color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-950' },
              { icon: FiDollarSign, value: stats.sotiladi, label: t('hero.stats.listings') + ' (sotiladi)', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950' },
              { icon: FiRefreshCw, value: stats.ayirboshlash, label: 'Ayirboshlash', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950' },
            ].map(({ icon: Icon, value, label, color, bg }, i) => (
              <div key={i} className="card p-5 flex items-center gap-4">
                <div className={`w-12 h-12 ${bg} rounded-2xl flex items-center justify-center shrink-0`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div>
                  <p className={`text-2xl font-bold ${color}`}>{value?.toLocaleString() || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-title">{t('categories.title')}</h2>
            <Link to="/listings" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
              Barchasi <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {CATEGORIES.map(({ key, icon, color }) => (
              <Link
                key={key}
                to={`/listings?category=${key}`}
                className="group flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary-200 dark:hover:border-primary-800 bg-white dark:bg-gray-800 hover:bg-primary-50 dark:hover:bg-primary-950 transition-all duration-200 text-center"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow text-2xl`}>
                  {icon}
                </div>
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {t(`categories.${key}`)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Free Listings */}
      {freeListings.length > 0 && (
        <section className="py-12 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
          <div className="page-container">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
                  <FiGift className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Bepul materiallar 🎁</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">To'lovsiz oling</p>
                </div>
              </div>
              <Link
                to="/listings?dealType=bepul"
                className="text-sm font-medium text-green-600 dark:text-green-400 hover:underline flex items-center gap-1"
              >
                Ko'proq <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {freeListings.map(listing => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Listings */}
      <section className="py-12 bg-gray-50 dark:bg-gray-950">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                <FiTrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">So'nggi e'lonlar</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Yangi qo'shilganlar</p>
              </div>
            </div>
            <Link
              to="/listings"
              className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
            >
              Barchasi <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : latestListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {latestListings.map(listing => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400 dark:text-gray-600">
              <p className="text-5xl mb-4">📭</p>
              <p className="text-lg font-medium">Hali e'lonlar yo'q</p>
              <Link to="/create-listing" className="btn-primary mt-4 inline-flex">
                Birinchi bo'lib e'lon qo'shing
              </Link>
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/listings" className="btn-primary px-8 py-3">
              Barcha e'lonlarni ko'rish
              <FiArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-accent-500">
        <div className="page-container text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ta'mirdan qolgan materiallari bormi?</h2>
          <p className="text-white/80 mb-8 max-w-lg mx-auto">
            Ularni tashlab yubormanig! Kimdir uchun qimmatbaho bo'lishi mumkin.
          </p>
          <Link to="/create-listing" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-600 font-bold rounded-2xl hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl">
            E'lon joylashtirish
            <FiArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
