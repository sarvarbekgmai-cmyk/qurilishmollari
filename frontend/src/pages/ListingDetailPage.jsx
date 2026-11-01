import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiMapPin, FiEye, FiClock, FiPhone, FiSend, FiShare2,
  FiHeart, FiEdit2, FiTrash2, FiUser, FiCheckCircle
} from 'react-icons/fi';
import { listingsAPI, messagesAPI } from '../api';
import useAuthStore from '../store/authStore';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { uz } from 'date-fns/locale';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    setLoading(true);
    try {
      const { data } = await listingsAPI.getOne(id);
      setListing(data.listing);
      if (user && data.listing.savedBy?.includes(user._id)) {
        setIsSaved(true);
      }
    } catch (err) {
      toast.error('E\'lonni yuklashda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Saqlash uchun tizimga kiring');
      return;
    }
    try {
      const { data } = await listingsAPI.toggleSave(id);
      setIsSaved(data.saved);
      toast.success(data.saved ? 'Saqlandi' : 'Saqlanganlardan o\'chirildi');
    } catch {
      toast.error('Xatolik yuz berdi');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Haqiqatan ham ushbu e\'lonni o\'chirmoqchimisiz?')) return;
    try {
      await listingsAPI.delete(id);
      toast.success('E\'lon muvaffaqiyatli o\'chirildi');
      navigate('/listings');
    } catch {
      toast.error('O\'chirishda xatolik yuz berdi');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Xabar yuborish uchun tizimga kiring');
      return;
    }
    if (!messageText.trim()) return;

    setSendingMsg(true);
    try {
      await messagesAPI.send({
        receiverId: listing.owner._id,
        text: messageText,
        listingId: listing._id,
      });
      toast.success('Xabar yuborildi!');
      setMessageText('');
      navigate(`/messages/${listing.owner._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xabar yuborib bo\'lmadi');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Havola nusxalandi!');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page-container py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">E'lon topilmadi yoki o'chirilgan</h2>
        <Link to="/listings" className="btn-primary">
          Barcha e'lonlarga qaytish
        </Link>
      </div>
    );
  }

  const isOwner = user && listing.owner && (user._id === listing.owner._id || user.role === 'admin');

  return (
    <div className="py-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="page-container">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/" className="hover:text-primary-600">Bosh sahifa</Link>
            <span>/</span>
            <Link to={`/listings?category=${listing.category}`} className="hover:text-primary-600 capitalize">
              {t(`categories.${listing.category}`)}
            </Link>
            <span>/</span>
            <span className="text-gray-800 dark:text-gray-200 truncate max-w-xs">{listing.title}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="btn-secondary py-2 px-3 text-sm flex items-center gap-1.5"
            >
              <FiShare2 className="w-4 h-4" />
              Ulashish
            </button>
            <button
              onClick={handleToggleSave}
              className={`btn-secondary py-2 px-3 text-sm flex items-center gap-1.5 ${
                isSaved ? 'text-red-500 border-red-300 dark:border-red-800' : ''
              }`}
            >
              <FiHeart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saqlangan' : 'Saqlash'}
            </button>
            {isOwner && (
              <>
                <Link
                  to={`/edit-listing/${listing._id}`}
                  className="btn-secondary py-2 px-3 text-sm flex items-center gap-1.5 text-blue-600"
                >
                  <FiEdit2 className="w-4 h-4" />
                  Tahrirlash
                </Link>
                <button
                  onClick={handleDelete}
                  className="btn-secondary py-2 px-3 text-sm flex items-center gap-1.5 text-red-600 hover:bg-red-50"
                >
                  <FiTrash2 className="w-4 h-4" />
                  O'chirish
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Gallery & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Gallery */}
            <div className="card overflow-hidden p-2">
              <div className="aspect-[16/10] bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden relative flex items-center justify-center">
                {listing.images && listing.images.length > 0 ? (
                  <img
                    src={listing.images[activeImg]?.url}
                    alt={listing.title}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-7xl opacity-40">🏗️</div>
                )}
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow ${
                    listing.dealType === 'bepul' ? 'bg-green-600 text-white' :
                    listing.dealType === 'sotiladi' ? 'bg-blue-600 text-white' :
                    'bg-purple-600 text-white'
                  }`}>
                    {listing.dealType === 'bepul' ? '🎁 Bepul hadya' :
                     listing.dealType === 'sotiladi' ? '💰 Sotiladi' : '🔄 Ayirboshlash'}
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              {listing.images && listing.images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto p-1">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImg(idx)}
                      className={`w-20 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                        activeImg === idx ? 'border-primary-600 scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description & Params */}
            <div className="card p-6 space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {listing.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <FiMapPin className="w-3.5 h-3.5 text-primary-500" />
                    {listing.city}, {listing.region}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiEye className="w-3.5 h-3.5" />
                    {listing.views || 0} marta ko'rildi
                  </span>
                  <span className="flex items-center gap-1">
                    <FiClock className="w-3.5 h-3.5" />
                    {listing.createdAt ? formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true, locale: uz }) : ''}
                  </span>
                </div>
              </div>

              {/* Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block text-xs">Holati</span>
                  <span className="font-semibold text-gray-900 dark:text-white capitalize">
                    {t(`listing.condition.${listing.condition}`)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block text-xs">Kategoriya</span>
                  <span className="font-semibold text-gray-900 dark:text-white capitalize">
                    {t(`categories.${listing.category}`)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block text-xs">Miqdor</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {listing.quantity ? `${listing.quantity} ${listing.unit || ''}` : 'Mavjud'}
                  </span>
                </div>
                {listing.dealType === 'ayirboshlash' && listing.exchangeFor && (
                  <div className="col-span-2 sm:col-span-3">
                    <span className="text-gray-500 dark:text-gray-400 block text-xs">Almashish sharti</span>
                    <span className="font-semibold text-purple-600 dark:text-purple-400">
                      🔄 {listing.exchangeFor}
                    </span>
                  </div>
                )}
              </div>

              {/* Description body */}
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
                  Material haqida to'liq ma'lumot
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line text-sm md:text-base">
                  {listing.description}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Price & Owner Contacts */}
          <div className="space-y-6">
            {/* Price Box */}
            <div className="card p-6">
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold block mb-1">
                Kelishuv shakli
              </span>
              {listing.dealType === 'sotiladi' ? (
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-primary-600 dark:text-primary-400">
                    {listing.price ? listing.price.toLocaleString() : 0}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-1.5 font-medium">so'm</span>
                </div>
              ) : listing.dealType === 'bepul' ? (
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-green-600 dark:text-green-400">
                    Bepul Hadya
                  </span>
                  <p className="text-xs text-gray-500 mt-1">Ushbu material beg'araz bepul beriladi</p>
                </div>
              ) : (
                <div className="mb-4">
                  <span className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">
                    Ayirboshlash
                  </span>
                  <p className="text-xs text-gray-500 mt-1">Boshqa material yoki xizmatga almashinadi</p>
                </div>
              )}

              {/* Call Button */}
              {listing.showPhone && listing.phone && (
                <div className="mb-3">
                  {showPhone ? (
                    <a
                      href={`tel:${listing.phone}`}
                      className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
                    >
                      <FiPhone className="w-5 h-5" />
                      {listing.phone}
                    </a>
                  ) : (
                    <button
                      onClick={() => setShowPhone(true)}
                      className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
                    >
                      <FiPhone className="w-5 h-5" />
                      Raqamni ko'rsatish
                    </button>
                  )}
                </div>
              )}

              {listing.telegram && (
                <a
                  href={`https://t.me/${listing.telegram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary w-full py-2.5 text-sm flex items-center justify-center gap-2 text-sky-500 hover:text-sky-600"
                >
                  <FiSend className="w-4 h-4" />
                  Telegram orqali yozish (@{listing.telegram.replace('@', '')})
                </a>
              )}
            </div>

            {/* Owner Info Box */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FiUser className="text-primary-500" />
                Material egasi
              </h3>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                  {listing.owner?.avatar ? (
                    <img src={listing.owner.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    listing.owner?.name?.[0]?.toUpperCase() || 'U'
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                    {listing.owner?.name}
                    <FiCheckCircle className="w-4 h-4 text-emerald-500" title="Tasdiqlangan" />
                  </h4>
                  <p className="text-xs text-gray-400">
                    Platformada {listing.owner?.createdAt ? formatDistanceToNow(new Date(listing.owner.createdAt), { addSuffix: true, locale: uz }) : 'Yangi'}
                  </p>
                </div>
              </div>

              {/* In-app Message Form */}
              {isAuthenticated && user?._id !== listing.owner?._id && (
                <form onSubmit={handleSendMessage} className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <label className="label text-xs">Sayt ichida tezkor xabar yo'llash</label>
                  <textarea
                    rows={3}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Assalomu alaykum! Material hali bormi? Qachon olib ketsam bo'ladi?"
                    className="input-field text-sm mb-2 resize-none"
                    required
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg}
                    className="btn-primary w-full py-2 text-sm flex items-center justify-center gap-2"
                  >
                    <FiSend className="w-4 h-4" />
                    {sendingMsg ? 'Yuborilmoqda...' : 'Xabar yuborish'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
