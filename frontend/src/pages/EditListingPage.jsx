import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import { listingsAPI, uploadAPI } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'gisht', 'kafel', 'sement', 'qum', 'shag\'al', 'gips',
  'bo\'yoq', 'yog\'och', 'temir', 'alyuminiy', 'shifer',
  'eshik', 'derazalar', 'santexnika', 'elektr', 'izolyatsiya',
  'gipsokarton', 'klyey', 'plintus', 'polimer', 'boshqa'
];

const REGIONS = [
  'Toshkent shahar', 'Toshkent viloyati', 'Samarqand', 'Buxoro',
  'Andijon', 'Farg\'ona', 'Namangan', 'Qashqadaryo', 'Surxandaryo',
  'Xorazm', 'Navoiy', 'Jizzax', 'Sirdaryo', 'Qoraqalpog\'iston'
];

export default function EditListingPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(null);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const { data } = await listingsAPI.getOne(id);
      setFormData(data.listing);
      setImages(data.listing.images || []);
    } catch {
      toast.error('E\'lonni yuklashda xatolik yuz berdi');
      navigate('/listings');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (images.length + files.length > 5) {
      toast.error('Ko\'pi bilan 5 ta rasm yuklashingiz mumkin');
      return;
    }

    const data = new FormData();
    files.forEach((file) => data.append('images', file));

    setUploading(true);
    try {
      const res = await uploadAPI.uploadImages(data);
      setImages((prev) => [...prev, ...res.data.images]);
      toast.success('Rasmlar yuklandi');
    } catch {
      toast.error('Rasmlarni yuklashda xato');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: formData.dealType === 'sotiladi' ? Number(formData.price) : 0,
        images,
      };
      await listingsAPI.update(id, payload);
      toast.success(t('listing.updated'));
      navigate(`/listings/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'E\'lonni yangilab bo\'lmadi');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !formData) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="py-10 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
            E'lonni tahrirlash
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kerakli ma'lumotlarni o'zgartiring va saqlang
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              1. Asosiy ma'lumotlar
            </h2>

            <div>
              <label className="label">E'lon sarlavhasi *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="input-field"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Kategoriya *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`categories.${cat}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Holati *</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  <option value="yangi">Yangi</option>
                  <option value="yaxshi">Yaxshi holat</option>
                  <option value="qoniqarli">Qoniqarli</option>
                  <option value="ishlatilgan">Ishlatilgan</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Miqdori</label>
                <input
                  type="text"
                  name="quantity"
                  value={formData.quantity || ''}
                  onChange={handleInputChange}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Birlik</label>
                <select
                  name="unit"
                  value={formData.unit || ''}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  <option value="dona">dona</option>
                  <option value="qop">qop</option>
                  <option value="kg">kg</option>
                  <option value="m²">m²</option>
                  <option value="m³">m³</option>
                  <option value="metr">metr</option>
                  <option value="litr">litr</option>
                  <option value="blok">blok</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Tavsif *</label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                className="input-field resize-none"
                required
              />
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              2. Kelishuv turi
            </h2>

            <div className="grid grid-cols-3 gap-3">
              {[
                { type: 'bepul', label: '🎁 Bepul' },
                { type: 'sotiladi', label: '💰 Sotiladi' },
                { type: 'ayirboshlash', label: '🔄 Ayirboshlash' },
              ].map((item) => (
                <div
                  key={item.type}
                  onClick={() => setFormData((prev) => ({ ...prev, dealType: item.type }))}
                  className={`p-3 rounded-xl border-2 cursor-pointer text-center font-bold text-sm ${
                    formData.dealType === item.type
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300'
                      : 'border-gray-200 dark:border-gray-800'
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </div>

            {formData.dealType === 'sotiladi' && (
              <div>
                <label className="label">Narxi (so'm)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price || 0}
                  onChange={handleInputChange}
                  className="input-field font-bold text-lg"
                />
              </div>
            )}

            {formData.dealType === 'ayirboshlash' && (
              <div>
                <label className="label">Almashish sharti</label>
                <input
                  type="text"
                  name="exchangeFor"
                  value={formData.exchangeFor || ''}
                  onChange={handleInputChange}
                  className="input-field"
                />
              </div>
            )}
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              3. Rasmlar
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-full"
                  >
                    <FiX className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-primary-500 cursor-pointer bg-gray-50 dark:bg-gray-800/40">
                  <FiUploadCloud className="w-6 h-6 text-gray-400 mb-1" />
                  <span className="text-xs text-gray-500">
                    {uploading ? 'Yuklanmoqda...' : 'Rasm qo\'shish'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-8"
            >
              {submitting ? 'Saqlanmoqda...' : 'O\'zgarishlarni saqlash'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
