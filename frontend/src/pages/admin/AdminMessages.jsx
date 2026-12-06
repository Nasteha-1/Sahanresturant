import { useEffect, useState } from 'react';
import { FiMail, FiPhone, FiCheck, FiMessageSquare, FiRefreshCw } from 'react-icons/fi';
import { contactApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { formatDateTime, asArray } from '../../utils/format';
import { PageLoader } from '../../components/Spinner';

const AdminMessages = () => {
  usePageTitle('Messages');
  const { success, error: toastError } = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await contactApi.list();
      setMessages(asArray(data.data));
    } catch {
      toastError('Unable to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markRead = async (message) => {
    try {
      await contactApi.markRead(message.id);
      setMessages((current) =>
        current.map((item) => (item.id === message.id ? { ...item, isRead: true } : item))
      );
      success('Marked as read');
    } catch {
      toastError('Unable to update message');
    }
  };

  const unread = messages.filter((message) => !message.isRead).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">Messages</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            {messages.length} messages · {unread} unread
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline btn-sm">
          <FiRefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {loading ? (
        <PageLoader label="Loading messages..." />
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest-900/15 bg-white/60 px-6 py-16 text-center">
          <FiMessageSquare className="mx-auto h-10 w-10 text-forest-800/40" />
          <p className="mt-3 text-sm text-charcoal-500">No messages yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`rounded-2xl border bg-white p-5 shadow-soft ${
                message.isRead ? 'border-forest-900/5' : 'border-gold-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-forest-900">{message.name}</p>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-charcoal-500">
                    <a href={`mailto:${message.email}`} className="inline-flex items-center gap-1 hover:text-gold-600">
                      <FiMail className="h-3.5 w-3.5" /> {message.email}
                    </a>
                    {message.phone && (
                      <span className="inline-flex items-center gap-1">
                        <FiPhone className="h-3.5 w-3.5" /> {message.phone}
                      </span>
                    )}
                  </div>
                </div>
                {message.isRead ? (
                  <span className="rounded-full bg-forest-800/5 px-2.5 py-1 text-xs font-medium text-charcoal-500">
                    Read
                  </span>
                ) : (
                  <span className="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-700">
                    New
                  </span>
                )}
              </div>
              {message.subject && (
                <p className="mt-3 text-sm font-semibold text-forest-900">{message.subject}</p>
              )}
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{message.message}</p>
              <div className="mt-4 flex items-center justify-between border-t border-forest-900/5 pt-3">
                <span className="text-xs text-charcoal-400">{formatDateTime(message.createdAt)}</span>
                {!message.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(message)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:text-gold-600"
                  >
                    <FiCheck className="h-4 w-4" /> Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
