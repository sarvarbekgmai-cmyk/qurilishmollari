import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiUploadCloud, FiX, FiCheck } from 'react-icons/fi';
import { listingsAPI, uploadAPI } from '../api';
import useAuthStore from '../store/authStore';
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

export default function CreateListingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'sement',
    condition: 'yaxshi',
    dealType: 'bepul',
    price: 0,
    exchangeFor: '',
    quantity: '',
    unit: 'dona',
    region: user?.region || 'Toshkent shahar',
    city: user?.city || '',
    phone: user?.phone || '',
    telegram: '',
    showPhone: true,
  });

  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
      toast.error('Rasmlarni yuklashda xatolik bo\'ldi');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.city) {
      toast.error('Iltimos, barcha majburiy maydonlarni to\'ldiring');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: formData.dealType === 'sotiladi' ? Number(formData.price) : 0,
        images,
      };
      const { data } = await listingsAPI.create(payload);
      toast.success(t('listing.published'));
      navigate(`/listings/${data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'E\'lon yaratishda xato');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
            Yangi e'lon qo'shish
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Ortiqcha qurilish materiallarini joylashtiring va muhtojlar bilan bo'lishing
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Info Card */}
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
                placeholder="Masalan: 4 qop sement (M-400) va gipsokarton bo'laklari"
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
                <label className="label">Material holati *</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  <option value="yangi">Yangi (ishlatilmagan)</option>
                  <option value="yaxshi">Yaxshi holatda</option>
                  <option value="qoniqarli">Qoniqarli</option>
                  <option value="ishlatilgan">Ishlatilgan / qoldiq</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Miqdori / O'lchami</label>
                <input
                  type="text"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="Masalan: 3, 15, 2.5"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">O'lchov birligi</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  <option value="dona">dona</option>
                  <option value="qop">qop</option>
                  <option value="kg">kg</option>
                  <option value="m²">m² (kvadrat metr)</option>
                  <option value="m³">m³ (kub metr)</option>
                  <option value="metr">metr</option>
                  <option value="litr">litr</option>
                  <option value="blok">blok</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Batafsil tavsif *</label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Material qayerda turibdi, nima uchun ortib qolgan, olib ketish shartlari qanday va hokazo..."
                className="input-field resize-none"
                required
              />
            </div>
          </div>

          {/* Deal Type & Price */}
          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              2. Kelishuv sharti va narx
            </h2>

            <div className="grid grid-cols-3 gap-3">
              {[
                { type: 'bepul', label: '🎁 Bepul beraman', desc: 'Hadya yoki ehson' },
                { type: 'sotiladi', label: '💰 Arzon sotaman', desc: 'Pullik kelishuv' },
                { type: 'ayirboshlash', label: '🔄 Ayirboshlayman', desc: 'Boshqa narsaga' },
              ].map((item) => (
                <div
                  key={item.type}
                  onClick={() => setFormData((prev) => ({ ...prev, dealType: item.type }))}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all text-center ${
                    formData.dealType === item.type
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300'
                      : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'
                  }`}
                >
                  <div className="font-bold text-sm mb-1">{item.label}</div>
                  <div className="text-xs text-gray-400">{item.desc}</div>
                </div>
              ))}
            </div>

            {formData.dealType === 'sotiladi' && (
              <div className="animate-slide-down">
                <label className="label">Narxi (so'mda) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  className="input-field text-lg font-bold"
                  required
                />
              </div>
            )}

            {formData.dealType === 'ayirboshlash' && (
              <div className="animate-slide-down">
                <label className="label">Nima bilan almashtirasiz? *</label>
                <input
                  type="text"
                  name="exchangeFor"
                  value={formData.exchangeFor}
                  onChange={handleInputChange}
                  placeholder="Masalan: 1 qop rotbandga yoki mix-shuruplarga"
                  className="input-field"
                  required
                />
              </div>
            )}
          </div>

          {/* Photos Upload */}
          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              3. Rasmlar (5 tagacha)
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-full shadow hover:bg-red-700"
                  >
                    <FiX className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-primary-500 cursor-pointer bg-gray-50 dark:bg-gray-800/40 transition-colors">
                  <FiUploadCloud className="w-7 h-7 text-gray-400 mb-1" />
                  <span className="text-xs text-gray-500 font-medium text-center px-2">
                    {uploading ? 'Yuklanmoqda...' : 'Rasm tanlash'}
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

          {/* Location & Contacts */}
          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              4. Manzil va Aloqa
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Viloyat / Shahar *</label>
                <select
                  name="region"
                  value={formData.region}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  {REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Tuman / Aniq manzil *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Masalan: Chilonzor tumani, 9-mavze"
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Telefon raqam *</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+998 90 123 45 67"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">Telegram username</label>
                <input
                  type="text"
                  name="telegram"
                  value={formData.telegram}
                  onChange={handleInputChange}
                  placeholder="@foydalanuvchi"
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="showPhone"
                name="showPhone"
                checked={formData.showPhone}
                onChange={handleInputChange}
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="showPhone" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                Telefon raqamim barchaga ko'rinsin
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3 pt-4">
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
              {submitting ? 'Saqlanmoqda...' : 'E\'lonni chiqarish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
