import { format, formatDistance, formatDistanceToNow } from 'date-fns';

export const formatDate = (date, formatString = 'PPp') => {
  if (!date) return 'N/A';
  return format(new Date(date), formatString);
};

export const formatTimeAgo = (date) => {
  if (!date) return 'N/A';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const formatDuration = (start, end) => {
  if (!start || !end) return 'N/A';
  return formatDistance(new Date(start), new Date(end));
};

export const getConnectionStatus = (lastConnection) => {
  if (!lastConnection) return 'unknown';
  
  const now = new Date();
  const lastConn = new Date(lastConnection);
  const diffMinutes = (now - lastConn) / (1000 * 60);

  if (diffMinutes < 5) return 'online';
  if (diffMinutes < 60) return 'offline';
  return 'unknown';
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'online':
      return 'text-green-600 bg-green-100';
    case 'offline':
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getStatusDotColor = (status) => {
  switch (status) {
    case 'online':
      return 'bg-green-500';
    case 'offline':
      return 'bg-red-500';
    default:
      return 'bg-gray-400';
  }
};
