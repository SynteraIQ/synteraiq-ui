'use client';

import { useFetchPlaybooks, type Playbook } from '../api/playbooks-api';
import {
  Card,
  Badge,
  Button,
  Input,
  IQPanelView,
} from '@synteraiq/design-system';
import { BookOpen, Sparkles, Package, Code, RefreshCw } from 'lucide-react';
import { useState } from 'react';

export function PlaybooksList() {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Fetch playbooks using workspace API hook
  const { data: playbooksResponse, isLoading, error, refetch } = useFetchPlaybooks();
  const playbooks = playbooksResponse?.items || [];

  // Filter playbooks based on search query
  const filteredPlaybooks = playbooks.filter((playbook: Playbook) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      playbook.name?.toLowerCase().includes(query) ||
      playbook.code?.toLowerCase().includes(query) ||
      playbook.description?.toLowerCase().includes(query) ||
      playbook.domain?.toLowerCase().includes(query)
    );
  });


  // Get playbook badge color based on status
  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'secondary';
      case 'draft':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return (
      <IQPanelView>
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Loading playbooks...</span>
        </div>
      </IQPanelView>
    );
  }

  if (error) {
    return (
      <IQPanelView>
        <div className="flex flex-col items-center justify-center p-8">
          <p className="text-destructive mb-4">Failed to load playbooks</p>
          <Button onClick={() => refetch()} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </IQPanelView>
    );
  }

  return (
    <IQPanelView>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Manage Assistants</h1>
            <p className="text-muted-foreground mt-1">
              View and manage your AI assistants (playbooks)
            </p>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Input
            placeholder="Search playbooks by name, code, or domain..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>

        {/* Playbooks List */}
        {filteredPlaybooks.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? 'No playbooks found' : 'No playbooks available'}
            </h3>
            <p className="text-muted-foreground">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'Playbooks will appear here once they are seeded for your account'}
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPlaybooks.map((playbook: Playbook) => (
              <Card
                key={playbook.id}
                className="p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      {playbook.is_custom ? (
                        <Code className="h-5 w-5 text-primary" />
                      ) : (
                        <Sparkles className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{playbook.name}</h3>
                      <p className="text-sm text-muted-foreground">{playbook.code}</p>
                    </div>
                  </div>
                  <Badge variant={getStatusBadgeVariant(playbook.status)}>
                    {playbook.status}
                  </Badge>
                </div>

                {playbook.description && (
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {playbook.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground capitalize">
                      {playbook.domain}
                    </span>
                  </div>
                  {playbook.version && (
                    <span className="text-xs text-muted-foreground">
                      v{playbook.version}
                    </span>
                  )}
                </div>

                {playbook.is_custom && (
                  <div className="mt-3 pt-3 border-t">
                    <Badge variant="outline" className="text-xs">
                      Custom Playbook
                    </Badge>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Summary */}
        {filteredPlaybooks.length > 0 && (
          <div className="text-sm text-muted-foreground text-center">
            Showing {filteredPlaybooks.length} of {playbooks.length} playbook{playbooks.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </IQPanelView>
  );
}

