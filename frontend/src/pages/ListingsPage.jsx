import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ListingCard from '../components/listings/ListingCard';
import ListingFilter from '../components/listings/ListingFilter';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { listingsAPI } from '../api';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function ListingsPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'barchasi',
    dealType: searchParams.get('dealType') || 'barchasi',
    condition: searchParams.get('condition') || 'barchasi',
    region: searchParams.get('region') || 'barchasi',
    city: searchParams.get('city') || '',
    sort: searchParams.get('sort') || '-createdAt',
    page: parseInt(searchParams.get('page')) || 1,
  });

  const [listings, setListings] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const { data } = await listingsAPI.getAll({
        ...filters,
        limit: 12,
      });
      setListings(data.listings || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('E\'lonlarni yuklashda xatolik:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cat = searchParams.get('category');
    const q = searchParams.get('search');
    const dt = searchParams.get('dealType');
    const reg = searchParams.get('region');
    const p = parseInt(searchParams.get('page')) || 1;

    setFilters((prev) => ({
      ...prev,
      category: cat || 'barchasi',
      search: q || '',
      dealType: dt || 'barchasi',
      region: reg || 'barchasi',
      page: p,
    }));
  }, [searchParams]);

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setFilters((prev) => ({ ...prev, page: newPage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="py-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="page-container">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {t('nav.listings')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Mavjud barcha qurilish materiallari va e'lonlar
          </p>
        </div>

        {/* Filter component */}
        <div className="mb-8">
          <ListingFilter
            filters={filters}
            onChange={setFilters}
            onSearch={fetchListings}
            total={total}
          />
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : listings.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => handlePageChange(filters.page - 1)}
                  disabled={filters.page <= 1}
                  className="btn-secondary p-2 disabled:opacity-40"
                >
                  <FiChevronLeft className="w-5 h-5" />
                </button>

                {[...Array(totalPages)].map((_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all ${
                        filters.page === p
                          ? 'bg-primary-600 text-white shadow-md'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(filters.page + 1)}
                  disabled={filters.page >= totalPages}
                  className="btn-secondary p-2 disabled:opacity-40"
                >
                  <FiChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-8">
            <p className="text-5xl mb-4">🔍</p>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              E'lonlar topilmadi
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Qidiruv so'zini o'zgartirib ko'ring yoki filtrlarni tozalang
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
