'use client';

import { use, useState } from 'react';
import {
  Card,
  Button,
  Textarea,
  IQPanel,
  IQPanelView,
  IQPanelViewType,
} from '@synteraiq/design-system';
import { MessageSquare, ThumbsUp, ThumbsDown, Star, TrendingUp, AlertCircle } from 'lucide-react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { KnowledgePlaybookSubNav } from '@/src/features/platform/knowledge/ui/KnowledgePlaybookSubNav/KnowledgePlaybookSubNav';

interface FeedbackIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function FeedbackIQContent() {
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');

  const feedbackStats = [
    { label: 'Total Feedback', value: '2,341', change: '+12%' },
    { label: 'Avg Rating', value: '4.3/5', change: '+0.2' },
    { label: 'Response Rate', value: '89%', change: '+5%' },
    { label: 'Satisfaction', value: '92%', change: '+3%' },
  ];

  const recentFeedback = [
    {
      id: 1,
      user: 'John Doe',
      rating: 5,
      comment: 'Excellent accuracy in document search results',
      time: '2 hours ago',
      type: 'positive',
    },
    {
      id: 2,
      user: 'Jane Smith',
      rating: 3,
      comment: 'Response time could be improved for large documents',
      time: '5 hours ago',
      type: 'neutral',
    },
    {
      id: 3,
      user: 'Mike Johnson',
      rating: 4,
      comment: 'Very helpful for finding relevant information quickly',
      time: '1 day ago',
      type: 'positive',
    },
  ];

  const getFeedbackIcon = (type: string) => {
    switch (type) {
      case 'positive':
        return <ThumbsUp className="h-3 w-3 text-green-600" />;
      case 'negative':
        return <ThumbsDown className="h-3 w-3 text-red-600" />;
      default:
        return <AlertCircle className="h-3 w-3 text-yellow-600" />;
    }
  };

  return (
    <IQPanelView>
      <KnowledgePlaybookSubNav />

      <div className="px-4 py-3 space-y-4 max-w-7xl mx-auto">
        <div className="text-center mb-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <MessageSquare className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">Feedback</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Collect and analyze user feedback to improve Knowledge Assistant performance
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {feedbackStats.map((stat) => (
            <Card key={stat.label} className="p-3">
              <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
              <div className="flex items-baseline justify-between">
                <p className="text-lg font-semibold">{stat.value}</p>
                <span
                  className={`text-xs ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}
                >
                  {stat.change}
                </span>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Star className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Submit feedback</h2>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Rate your experience</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setSelectedRating(rating)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          rating <= selectedRating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Your feedback</p>
                <Textarea
                  placeholder="Share your thoughts about answers, search, or uploads..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="h-20 text-xs"
                />
              </div>

              <Button size="sm" className="w-full" type="button">
                Submit feedback
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Recent feedback</h2>
            </div>

            <div className="space-y-2">
              {recentFeedback.map((feedback) => (
                <div
                  key={feedback.id}
                  className="p-2 border rounded hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{feedback.user}</span>
                      {getFeedbackIcon(feedback.type)}
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < feedback.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{feedback.comment}</p>
                  <p className="text-xs text-muted-foreground">{feedback.time}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-4">
          <h2 className="text-sm font-semibold mb-3">Feedback by category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Accuracy', pct: 87, color: 'bg-green-500' },
              { label: 'Speed', pct: 72, color: 'bg-yellow-500' },
              { label: 'Relevance', pct: 91, color: 'bg-green-500' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-muted-foreground">{row.label}</p>
                  <p className="text-xs font-medium">{row.pct}%</p>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </IQPanelView>
  );
}

export default function FeedbackIQPage({ params }: FeedbackIQPageProps) {
  use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-feedback',
      mainComponent: <FeedbackIQContent />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
