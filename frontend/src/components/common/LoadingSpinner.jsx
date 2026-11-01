export default function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
    xl: 'w-16 h-16 border-4',
  };

  return (
    <div className={`${sizes[size]} border-primary-200 dark:border-gray-700 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin ${className}`} />
  );
}
