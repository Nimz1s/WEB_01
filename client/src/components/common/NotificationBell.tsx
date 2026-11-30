
import { useState } from 'react';
import useNotifications from '@/hooks/useNotifications';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    isLoading,
    isError,
    markAsRead,
    isMarkingAsRead,
  } = useNotifications();

  const handleNotificationClick = (id: string, isRead: boolean) => {
    if (!isRead) {
      markAsRead(id);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="relative rounded-lg p-2 text-xl transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
        aria-label="Сповіщення"
        aria-expanded={isOpen}
      >
        🔔

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-semibold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Сповіщення
            </h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Непрочитаних: {unreadCount}
            </span>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading && (
              <p className="p-4 text-sm text-gray-500">
                Завантаження сповіщень...
              </p>
            )}

            {isError && (
              <p className="p-4 text-sm text-red-600">
                Не вдалося завантажити сповіщення.
              </p>
            )}

            {!isLoading && !isError && notifications.length === 0 && (
              <p className="p-4 text-sm text-gray-500 dark:text-gray-400">
                Поки що немає сповіщень.
              </p>
            )}

            {notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                disabled={!notification.isRead && isMarkingAsRead}
                onClick={() =>
                  handleNotificationClick(
                    notification.id,
                    notification.isRead,
                  )
                }
                className={`block w-full border-b border-gray-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800 ${
                  !notification.isRead
                    ? 'bg-primary-50 dark:bg-gray-800'
                    : ''
                }`}
              >
                <div className="flex items-start gap-2">
                  {!notification.isRead && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-gray-800 dark:text-gray-200">
                      {notification.message}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(notification.createdAt).toLocaleString('uk-UA')}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
