import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiMapPin, FiEye, FiHeart, FiClock, FiPhone } from 'react-icons/fi';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { uz } from 'date-fns/locale';
import { listingsAPI } from '../../api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const CATEGORY_ICONS = {
  gisht: '🧱', kafel: '🪟', sement: '⬜', qum: '🏜️',
  'shag\'al': '🪨', gips: '🏗', 'bo\'yoq': '🎨', 'yog\'och': '🪵',
  temir: '⚙️', alyuminiy: '🔩', shifer: '🏠', eshik: '🚪',
  derazalar: '🪟', santexnika: '🚿', elektr: '⚡', izolyatsiya: '🛡',
  gipsokarton: '📦', klyey: '🗂', plintus: '📐', polimer: '🔬', boshqa: '📦'
};

const DEAL_COLORS = {
  bepul: 'badge-free',
  sotiladi: 'badge-sale',
  ayirboshlash: 'badge-exchange',
};

const DEAL_LABELS_UZ = {
  bepul: 'Bepul',
  sotiladi: 'Sotiladi',
  ayirboshlash: 'Ayirboshlash',
};

export default function ListingCard({ listing, onSaveToggle }) {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [savedState, setSavedState] = useState(
    listing.savedBy?.includes(user?._id) || false
  );

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Saqlash uchun tizimga kiring');
      return;
    }
    setSaving(true);
    try {
      const { data } = await listingsAPI.toggleSave(listing._id);
      setSavedState(data.saved);
      if (onSaveToggle) onSaveToggle(listing._id, data.saved);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const timeAgo = listing.createdAt
    ? formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true, locale: uz })
    : '';

  const mainImage = listing.images?.[0]?.url;

  return (
    <Link
      to={`/listings/${listing._id}`}
      className="card group block overflow-hidden hover:-translate-y-1 transition-transform duration-300"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-gray-100 dark:bg-gray-700 overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl opacity-50">
              {CATEGORY_ICONS[listing.category] || '📦'}
            </span>
          </div>
        )}

        {/* Deal Badge */}
        <div className="absolute top-2 left-2">
          <span className={DEAL_COLORS[listing.dealType]}>
            {listing.dealType === 'bepul' && '🎁 '}
            {listing.dealType === 'sotiladi' && '💰 '}
            {listing.dealType === 'ayirboshlash' && '🔄 '}
            {DEAL_LABELS_UZ[listing.dealType]}
          </span>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className={`absolute top-2 right-2 p-2 rounded-xl backdrop-blur-sm transition-all ${
            savedState
              ? 'bg-red-500 text-white'
              : 'bg-white/90 dark:bg-gray-800/90 text-gray-400 hover:text-red-500'
          }`}
        >
          <FiHeart className={`w-4 h-4 ${savedState ? 'fill-current' : ''}`} />
        </button>

        {/* Category icon overlay */}
        {!mainImage && (
          <div className="absolute bottom-2 right-2 w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
            <span className="text-sm">{CATEGORY_ICONS[listing.category] || '📦'}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight mb-1.5 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {listing.title}
        </h3>

        {/* Price */}
        {listing.dealType === 'sotiladi' && listing.price > 0 ? (
          <p className="text-primary-600 dark:text-primary-400 font-bold text-base mb-2">
            {listing.price.toLocaleString()} so'm
          </p>
        ) : listing.dealType === 'bepul' ? (
          <p className="text-green-600 dark:text-green-400 font-bold text-base mb-2">Bepul</p>
        ) : (
          <p className="text-purple-600 dark:text-purple-400 font-semibold text-sm mb-2">
            {listing.exchangeFor ? `🔄 ${listing.exchangeFor}` : 'Ayirboshlash'}
          </p>
        )}

        {/* Condition */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            listing.condition === 'yangi'
              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400'
              : listing.condition === 'yaxshi'
              ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
          }`}>
            {t(`listing.condition.${listing.condition}`)}
          </span>
          {listing.quantity && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {listing.quantity} {listing.unit}
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
          <div className="flex items-center gap-1">
            <FiMapPin className="w-3 h-3" />
            <span className="truncate max-w-[100px]">{listing.city}, {listing.region}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <FiEye className="w-3 h-3" />
              <span>{listing.views || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiClock className="w-3 h-3" />
              <span>{timeAgo}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
