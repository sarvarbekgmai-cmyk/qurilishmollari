import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiSearch, FiFilter, FiX, FiChevronDown } from 'react-icons/fi';

const CATEGORIES = [
  'barchasi', 'gisht', 'kafel', 'sement', 'qum', 'shag\'al', 'gips',
  'bo\'yoq', 'yog\'och', 'temir', 'alyuminiy', 'shifer', 'eshik',
  'derazalar', 'santexnika', 'elektr', 'izolyatsiya', 'gipsokarton',
  'klyey', 'plintus', 'polimer', 'boshqa'
];

const REGIONS = [
  'barchasi', 'Toshkent shahar', 'Toshkent viloyati', 'Samarqand', 'Buxoro',
  'Andijon', 'Farg\'ona', 'Namangan', 'Qashqadaryo', 'Surxandaryo',
  'Xorazm', 'Navoiy', 'Jizzax', 'Sirdaryo', 'Qoraqalpog\'iston'
];

const DEAL_TYPES = ['barchasi', 'bepul', 'sotiladi', 'ayirboshlash'];
const CONDITIONS = ['barchasi', 'yangi', 'yaxshi', 'qoniqarli', 'ishlatilgan'];
const SORTS = [
  { value: '-createdAt', label: 'Yangi' },
  { value: 'createdAt', label: 'Eski' },
  { value: 'price', label: 'Arzon narx' },
  { value: '-price', label: 'Qimmat narx' },
  { value: '-views', label: 'Mashhur' },
];

export default function ListingFilter({ filters, onChange, onSearch, total }) {
  const { t } = useTranslation();
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const handleReset = () => {
    onChange({
      search: '',
      category: 'barchasi',
      dealType: 'barchasi',
      condition: 'barchasi',
      region: 'barchasi',
      city: '',
      sort: '-createdAt',
      page: 1,
    });
  };

  const hasActiveFilters = filters.category !== 'barchasi' ||
    filters.dealType !== 'barchasi' ||
    filters.condition !== 'barchasi' ||
    filters.region !== 'barchasi' ||
    filters.search;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch?.()}
            placeholder={t('hero.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <button
          onClick={() => setShowMobileFilter(!showMobileFilter)}
          className={`md:hidden flex items-center gap-2 btn-secondary ${hasActiveFilters ? 'border-primary-500 text-primary-600' : ''}`}
        >
          <FiFilter className="w-4 h-4" />
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-primary-500" />
          )}
        </button>
        <button onClick={onSearch} className="btn-primary hidden md:flex">
          <FiSearch className="w-4 h-4" />
          {t('filter.search')}
        </button>
      </div>

      {/* Filter Row (Desktop) */}
      <div className="hidden md:flex items-center gap-3 flex-wrap">
        <select
          value={filters.category || 'barchasi'}
          onChange={(e) => handleChange('category', e.target.value)}
          className="select-field w-auto"
        >
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'barchasi' ? t('filter.all') : t(`categories.${cat}`)}
            </option>
          ))}
        </select>

        <select
          value={filters.dealType || 'barchasi'}
          onChange={(e) => handleChange('dealType', e.target.value)}
          className="select-field w-auto"
        >
          {DEAL_TYPES.map(type => (
            <option key={type} value={type}>
              {type === 'barchasi' ? 'Barcha turlar' :
               type === 'bepul' ? '🎁 Bepul' :
               type === 'sotiladi' ? '💰 Sotiladi' : '🔄 Ayirboshlash'}
            </option>
          ))}
        </select>

        <select
          value={filters.condition || 'barchasi'}
          onChange={(e) => handleChange('condition', e.target.value)}
          className="select-field w-auto"
        >
          {CONDITIONS.map(cond => (
            <option key={cond} value={cond}>
              {cond === 'barchasi' ? 'Barcha holatlar' : t(`listing.condition.${cond}`)}
            </option>
          ))}
        </select>

        <select
          value={filters.region || 'barchasi'}
          onChange={(e) => handleChange('region', e.target.value)}
          className="select-field w-auto"
        >
          {REGIONS.map(reg => (
            <option key={reg} value={reg}>
              {reg === 'barchasi' ? 'Barcha viloyatlar' : reg}
            </option>
          ))}
        </select>

        <select
          value={filters.sort || '-createdAt'}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="select-field w-auto"
        >
          {SORTS.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {hasActiveFilters && (
          <button onClick={handleReset} className="btn-secondary text-sm gap-1.5 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950">
            <FiX className="w-4 h-4" />
            {t('filter.reset')}
          </button>
        )}

        {total !== undefined && (
          <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
            {total} ta natija
          </span>
        )}
      </div>

      {/* Mobile Filter Dropdown */}
      {showMobileFilter && (
        <div className="md:hidden card p-4 space-y-3 animate-slide-down">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label text-xs">{t('filter.category')}</label>
              <select
                value={filters.category || 'barchasi'}
                onChange={(e) => handleChange('category', e.target.value)}
                className="select-field text-sm"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'barchasi' ? t('filter.all') : t(`categories.${cat}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label text-xs">{t('filter.dealType')}</label>
              <select
                value={filters.dealType || 'barchasi'}
                onChange={(e) => handleChange('dealType', e.target.value)}
                className="select-field text-sm"
              >
                {DEAL_TYPES.map(type => (
                  <option key={type} value={type}>
                    {type === 'barchasi' ? t('filter.all') : type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label text-xs">{t('filter.condition')}</label>
              <select
                value={filters.condition || 'barchasi'}
                onChange={(e) => handleChange('condition', e.target.value)}
                className="select-field text-sm"
              >
                {CONDITIONS.map(cond => (
                  <option key={cond} value={cond}>
                    {cond === 'barchasi' ? t('filter.all') : t(`listing.condition.${cond}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label text-xs">{t('filter.region')}</label>
              <select
                value={filters.region || 'barchasi'}
                onChange={(e) => handleChange('region', e.target.value)}
                className="select-field text-sm"
              >
                {REGIONS.map(reg => (
                  <option key={reg} value={reg}>
                    {reg === 'barchasi' ? t('filter.all') : reg}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            {hasActiveFilters && (
              <button onClick={handleReset} className="btn-secondary flex-1 text-sm text-red-600">
                <FiX className="w-4 h-4" />
                {t('filter.reset')}
              </button>
            )}
            <button onClick={() => { onSearch?.(); setShowMobileFilter(false); }} className="btn-primary flex-1 text-sm">
              <FiSearch className="w-4 h-4" />
              {t('filter.search')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
