import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCompass } from 'react-icons/fi';
import { usePageTitle } from '../hooks/usePageTitle';

const NotFound = () => {
  usePageTitle('Page Not Found');
  return (
    <div className="container-app flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-forest-800/10 text-forest-800">
        <FiCompass className="h-9 w-9" />
      </span>
      <p className="mt-6 font-display text-7xl font-bold text-gold-500">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-forest-900">
        This page wandered off the menu
      </h1>
      <p className="mt-3 max-w-md text-sm text-charcoal-500">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <FiArrowLeft className="h-4 w-4" /> Back Home
        </Link>
        <Link to="/menu" className="btn-outline">
          Browse Menu
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
