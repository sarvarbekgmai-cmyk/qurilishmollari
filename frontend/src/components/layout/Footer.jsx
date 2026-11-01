import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiGithub, FiInstagram, FiTwitter, FiPhone, FiMail } from 'react-icons/fi';

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  const categories = [
    'gisht', 'kafel', 'sement', 'bo\'yoq', 'yog\'och', 'eshik'
  ];

  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 border-t border-gray-800">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-lg">🏗</span>
              </div>
              <div>
                <span className="font-bold text-white text-lg">Build</span>
                <span className="font-bold text-accent-400 text-lg">Share</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-500 mb-4">
              {t('hero.subtitle')}
            </p>
            <div className="flex items-center gap-3">
              <a href="https://instagram.com/zohidjonmarksov" target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-gray-800 hover:bg-pink-600 hover:text-white transition-all" title="Instagram">
                <FiInstagram className="w-4 h-4" />
              </a>
              <a href="https://t.me/zohid_warrior" target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-gray-800 hover:bg-sky-500 hover:text-white transition-all text-xs font-bold" title="Telegram">
                TG
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Tezkor havolalar</h3>
            <ul className="space-y-2.5">
              <li><Link to="/" className="text-sm hover:text-white transition-colors">{t('nav.home')}</Link></li>
              <li><Link to="/listings" className="text-sm hover:text-white transition-colors">{t('nav.listings')}</Link></li>
              <li><Link to="/create-listing" className="text-sm hover:text-white transition-colors">{t('nav.addListing')}</Link></li>
              <li><Link to="/register" className="text-sm hover:text-white transition-colors">{t('nav.register')}</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('categories.title')}</h3>
            <ul className="space-y-2.5">
              {categories.map(cat => (
                <li key={cat}>
                  <Link
                    to={`/listings?category=${cat}`}
                    className="text-sm hover:text-white transition-colors capitalize"
                  >
                    {t(`categories.${cat}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Aloqa va Manzil</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5 text-sm">
                <FiPhone className="w-4 h-4 text-primary-400 shrink-0" />
                <a href="tel:+998505719163" className="hover:text-white transition-colors">+998 50 571 91 63</a>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <FiMail className="w-4 h-4 text-primary-400 shrink-0" />
                <a href="mailto:sarvarbekgmai@gmail.com" className="hover:text-white transition-colors">sarvarbekgmai@gmail.com</a>
              </li>
              <li className="text-sm text-gray-400 flex items-center gap-2">
                <span>📍 Xorazm viloyati, Shovot tumani</span>
              </li>
            </ul>

            <div className="mt-5 p-3 bg-gray-800/80 border border-gray-700/50 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">Telegram aloqa</p>
              <a href="https://t.me/zohid_warrior" target="_blank" rel="noreferrer" className="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors">
                @zohid_warrior
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            © {year} BuildShare. Barcha huquqlar himoyalangan.
          </p>
          <div className="flex items-center gap-4 text-sm">
            <a href="#" className="hover:text-white transition-colors">Maxfiylik siyosati</a>
            <a href="#" className="hover:text-white transition-colors">Foydalanish shartlari</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
