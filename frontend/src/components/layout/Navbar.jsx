import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiHome, FiList, FiPlusCircle, FiUser, FiMessageSquare,
  FiLogOut, FiMoon, FiSun, FiGlobe, FiMenu, FiX, FiShield,
  FiHeart, FiBell
} from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import useThemeStore from '../../store/themeStore';
import i18n from '../../utils/i18n';
import { messagesAPI } from '../../api';

// flagCode: flagcdn.com dagi bayroq kodi (ingliz tili uchun "gb")
const LANGS = [
  { code: 'uz', label: "O'zbek", flag: '🇺🇿', flagCode: 'uz' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', flagCode: 'ru' },
  { code: 'en', label: 'English', flag: '🇬🇧', flagCode: 'gb' },
];

// Windows bayroq emojisini chizmaydi (harf bo'lib qoladi), shuning uchun rasm ishlatamiz
function Flag({ code }) {
  return (
    <img
      src={`https://flagcdn.com/w20/${code}.png`}
      srcSet={`https://flagcdn.com/w40/${code}.png 2x`}
      width="20"
      height="15"
      alt=""
      className="inline-block w-5 h-[15px] rounded-sm object-cover shrink-0"
    />
  );
}

export default function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme, language, setLanguage } = useThemeStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnread();
      const interval = setInterval(fetchUnread, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUnread = async () => {
    try {
      const { data } = await messagesAPI.getUnreadCount();
      setUnreadCount(data.count || 0);
    } catch {}
  };

  const handleLangChange = (code) => {
    setLanguage(code);
    i18n.changeLanguage(code);
    setLangOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/', label: t('nav.home'), icon: FiHome },
    { to: '/listings', label: t('nav.listings'), icon: FiList },
  ];

  const currentLang = LANGS.find(l => l.code === language) || LANGS[0];

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'glass shadow-lg border-b border-white/20 dark:border-gray-700/50'
        : 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800'
    }`}>
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white text-lg font-bold">🏗</span>
            </div>
            <div className="hidden sm:block whitespace-nowrap">
              <span className="font-bold text-gray-900 dark:text-white text-lg">Build</span>
              <span className="font-bold gradient-text text-lg">Share</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                title={label}
                className={`flex items-center gap-2 px-3 lg:px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive(to)
                    ? 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {/* Tor ekranda (md) faqat ikonka, keng ekranda (lg) matn ham ko'rinadi */}
                <span className="hidden lg:inline">{label}</span>
              </Link>
            ))}

            {isAuthenticated && (
              <Link
                to="/create-listing"
                title={t('nav.addListing')}
                className="btn-primary text-sm ml-1 whitespace-nowrap"
              >
                <FiPlusCircle className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">{t('nav.addListing')}</span>
              </Link>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              title={theme === 'dark' ? t('common.light') : t('common.dark')}
            >
              {theme === 'dark' ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
            </button>

            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-sm font-medium"
                title="Tilni tanlash"
              >
                <Flag code={currentLang.flagCode} />
                <span className="hidden sm:inline uppercase">{currentLang.code}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-2 w-36 card py-1 z-50 shadow-lg border border-gray-100 dark:border-gray-800 animate-slide-down">
                  {LANGS.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLangChange(lang.code)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 ${
                        language === lang.code ? 'text-primary-600 dark:text-primary-400 font-semibold bg-primary-50/50 dark:bg-primary-950/30' : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Flag code={lang.flagCode} />
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <>
                {/* Messages */}
                <Link
                  to="/messages"
                  className="relative p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                >
                  <FiMessageSquare className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User Menu */}
                <div className="relative" ref={userRef}>
                  <button
                    onClick={() => setUserOpen(!userOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white text-sm font-bold">{user?.name?.[0]?.toUpperCase()}</span>
                      )}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300 max-w-[80px] truncate">
                      {user?.name}
                    </span>
                  </button>

                  {userOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 card py-1 z-50 animate-slide-down">
                      <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FiUser className="w-4 h-4" />
                        {t('nav.profile')}
                      </Link>
                      <Link
                        to="/profile?tab=saved"
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FiHeart className="w-4 h-4" />
                        {t('nav.saved')}
                      </Link>
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setUserOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950 transition-colors"
                        >
                          <FiShield className="w-4 h-4" />
                          {t('nav.admin')}
                        </Link>
                      )}
                      <div className="border-t border-gray-100 dark:border-gray-700 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                        >
                          <FiLogOut className="w-4 h-4" />
                          {t('nav.logout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm py-2 whitespace-nowrap">
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 whitespace-nowrap">
                  {t('nav.register')}
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              {menuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 py-3 animate-slide-down">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(to)
                    ? 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link
                to="/create-listing"
                onClick={() => setMenuOpen(false)}
                className="btn-primary w-full mt-3 text-sm"
              >
                <FiPlusCircle className="w-4 h-4" />
                {t('nav.addListing')}
              </Link>
            ) : (
              <div className="flex gap-2 mt-3">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary flex-1 text-sm py-2.5">
                  {t('nav.login')}
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary flex-1 text-sm py-2.5">
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
