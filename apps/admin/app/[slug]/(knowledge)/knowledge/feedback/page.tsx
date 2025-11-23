'use client';

import { use } from 'react';
import { Card, HeaderV2, Button, Input, Textarea } from '@synteraiq/design-system';
import { MessageSquare, ThumbsUp, ThumbsDown, Star, TrendingUp, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';

interface FeedbackIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function FeedbackIQPage({ params }: FeedbackIQPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');

  const feedbackStats = [
    { label: 'Total Feedback', value: '2,341', change: '+12%' },
    { label: 'Avg Rating', value: '4.3/5', change: '+0.2' },
    { label: 'Response Rate', value: '89%', change: '+5%' },
    { label: 'Satisfaction', value: '92%', change: '+3%' }
  ];

  const recentFeedback = [
    {
      id: 1,
      user: 'John Doe',
      rating: 5,
      comment: 'Excellent accuracy in document search results',
      time: '2 hours ago',
      type: 'positive'
    },
    {
      id: 2,
      user: 'Jane Smith',
      rating: 3,
      comment: 'Response time could be improved for large documents',
      time: '5 hours ago',
      type: 'neutral'
    },
    {
      id: 3,
      user: 'Mike Johnson',
      rating: 4,
      comment: 'Very helpful for finding relevant information quickly',
      time: '1 day ago',
      type: 'positive'
    }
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
    <div className="h-full flex flex-col bg-background">
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <MessageSquare className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">FeedbackIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Collect and analyze user feedback to improve AI performance
          </p>
        </div>

        {/* Feedback Stats */}
        <div className="grid grid-cols-4 gap-3">
          {feedbackStats.map((stat) => (
            <Card key={stat.label} className="p-3">
              <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
              <div className="flex items-baseline justify-between">
                <p className="text-lg font-semibold">{stat.value}</p>
                <span className={`text-xs ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change}
                </span>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Submit Feedback */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Star className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Submit Feedback</h2>
            </div>
            
            <div className="space-y-3">
              {/* Rating */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">Rate your experience</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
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

              {/* Feedback Text */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">Your feedback</p>
                <Textarea
                  placeholder="Share your thoughts about the AI responses..."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="h-20 text-xs"
                />
              </div>

              <Button size="sm" className="w-full">
                Submit Feedback
              </Button>
            </div>
          </Card>

          {/* Recent Feedback */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Recent Feedback</h2>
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
                  <p className="text-xs text-muted-foreground mb-1">
                    {feedback.comment}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {feedback.time}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Feedback Categories */}
        <Card className="p-4">
          <h2 className="text-sm font-semibold mb-3">Feedback by Category</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground">Accuracy</p>
                <p className="text-xs font-medium">87%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '87%' }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground">Speed</p>
                <p className="text-xs font-medium">72%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500" style={{ width: '72%' }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground">Relevance</p>
                <p className="text-xs font-medium">91%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '91%' }} />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}