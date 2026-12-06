import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLogOut,
  FiPackage,
  FiArrowRight,
  FiGrid,
  FiCalendar,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderApi } from '../services';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatCurrency, formatDate, asArray } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import { PageLoader } from '../components/Spinner';
import EmptyState from '../components/EmptyState';

const Account = () => {
  usePageTitle('My Account');
  const { user, logout, isAdmin } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    orderApi
      .myOrders()
      .then((res) => {
        if (active) setOrders(asArray(res.data?.data));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    success('You have been signed out');
    navigate('/');
  };

  return (
    <div className="container-app py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-900 sm:text-4xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">Manage your profile and view your orders.</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <Link to="/admin" className="btn-gold btn-sm">
              <FiGrid className="h-4 w-4" /> Admin
            </Link>
          )}
          <button type="button" onClick={handleLogout} className="btn-outline btn-sm">
            <FiLogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="h-fit card p-6">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-forest-800 font-display text-2xl font-bold text-cream-50">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-forest-900">{user?.name}</p>
              <p className="text-xs text-charcoal-400">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Customer'}
              </p>
            </div>
          </div>
          <div className="mt-6 space-y-3 text-sm text-charcoal-600">
            <p className="flex items-center gap-2">
              <FiMail className="h-4 w-4 text-gold-600" /> {user?.email}
            </p>
            <p className="flex items-center gap-2">
              <FiPhone className="h-4 w-4 text-gold-600" /> {user?.phone || 'Not provided'}
            </p>
            <p className="flex items-center gap-2">
              <FiCalendar className="h-4 w-4 text-gold-600" /> Joined {formatDate(user?.createdAt)}
            </p>
          </div>
          <Link to="/menu" className="btn-primary mt-6 w-full">
            Order Something <FiArrowRight className="h-4 w-4" />
          </Link>
        </aside>

        <section>
          <div className="flex items-center gap-2">
            <FiPackage className="h-5 w-5 text-gold-600" />
            <h2 className="font-display text-2xl font-semibold text-forest-900">My Orders</h2>
          </div>

          {loading ? (
            <PageLoader label="Loading your orders..." />
          ) : orders.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={FiPackage}
                title="No orders yet"
                description="When you place your first order it will appear here."
                actionLabel="Browse the Menu"
                actionTo="/menu"
              />
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-display text-lg font-semibold text-forest-900">
                        {order.orderNumber}
                      </p>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-xs text-charcoal-400">
                      {formatDate(order.createdAt)} · {order.items.length} item(s) ·{' '}
                      {order.orderType === 'DELIVERY' ? 'Delivery' : 'Pickup'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-display text-lg font-bold text-gold-600">
                      {formatCurrency(order.total)}
                    </span>
                    <Link
                      to={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&phone=${encodeURIComponent(order.customerPhone)}`}
                      className="btn-outline btn-sm"
                    >
                      Track <FiArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Account;
