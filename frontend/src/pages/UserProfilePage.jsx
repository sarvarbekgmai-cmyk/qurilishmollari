import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userAPI } from '../api';
import ListingCard from '../components/listings/ListingCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function UserProfilePage() {
  const { id } = useParams();
  const [profileUser, setProfileUser] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const { data } = await userAPI.getProfile(id);
      setProfileUser(data.user);
      setListings(data.listings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="page-container py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Foydalanuvchi topilmadi</h2>
        <Link to="/" className="btn-primary">Bosh sahifaga qaytish</Link>
      </div>
    );
  }

  return (
    <div className="py-10 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="page-container">
        <div className="card p-6 mb-8 flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-400 to-accent-400 flex items-center justify-center text-white text-2xl font-bold">
            {profileUser.avatar ? (
              <img src={profileUser.avatar} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              profileUser.name?.[0]?.toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{profileUser.name}</h1>
            <p className="text-sm text-gray-500 mt-1">📍 {profileUser.region || 'O\'zbekiston'}, {profileUser.city || ''}</p>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
          Foydalanuvchining e'lonlari ({listings.length})
        </h2>

        {listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listings.map((l) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center text-gray-400">
            Hozirda faol e'lonlari yo'q
          </div>
        )}
      </div>
    </div>
  );
}
