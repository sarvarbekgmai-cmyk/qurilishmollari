import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <span className="text-8xl font-black text-primary-600/30 mb-2">404</span>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        Sahifa topilmadi
      </h1>
      <p className="text-gray-500 max-w-sm mb-6">
        Kechirasiz, siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko'chirilgan.
      </p>
      <Link to="/" className="btn-primary">
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
