'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { env } from '@/src/features/platform/common/config/env';
import {
  fetchWithAuthRetry,
  useNotifications,
  type AppNotification,
} from '@/src/features/platform/notifications/providers/NotificationContext';
import { NotificationItem } from './NotificationItem';
import { Button, HeaderV2 } from '@synteraiq/design-system';
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';

const PAGE_SIZE = 50;
const apiBase = `${env.API_URL}/core/notifications`.replace(/\/+$/, '');

export function NotificationsInboxView() {
  const { slug } = useRequiredSlug();
  const { markAllAsRead, fetchNotifications } = useNotifications();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const loadPage = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const { response, hadToken } = await fetchWithAuthRetry(
        `${apiBase}/?page=${p}&page_size=${PAGE_SIZE}`,
        { method: 'GET' },
        'inbox.page'
      );
      if (!hadToken || !response.ok) {
        setItems([]);
        setHasMore(false);
        if (response.status === 401 || response.status === 403) {
          setError('Please sign in to view notifications.');
        } else if (!response.ok) {
          setError(`Failed to load notifications (${response.status})`);
        }
        return;
      }
      const data = await response.json();
      const list = (data.notifications || []) as AppNotification[];
      setItems(list);
      setUnreadCount(data.unread_count ?? data.unreadCount ?? 0);
      setHasMore(list.length === PAGE_SIZE);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(page);
  }, [page, loadPage]);

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    await fetchNotifications();
    await loadPage(page);
  };

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-3xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <HeaderV2 title="Notifications" subtitle="All your in-app notifications" compact />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/${slug}/settings/notifications`} className="inline-flex items-center gap-1">
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </Button>
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" type="button" onClick={() => void handleMarkAllRead()}>
              Mark all as read
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No notifications yet.</p>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border bg-card">
          {items.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasMore || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
