'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@synteraiq/design-system';
import { Card, CardContent } from '@synteraiq/design-system';
import { Home, ArrowLeft, Search, FileQuestion } from 'lucide-react';

/**
 * 404 Not Found Page
 *
 * Displays when users navigate to a non-existent route.
 * Provides helpful navigation options to get back on track.
 */
export default function NotFound() {
  const router = useRouter();

  const handleGoHome = () => {
    router.push('/');
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="max-w-2xl w-full">
        <Card className="border-border shadow-lg animate-fade-in">
          <CardContent className="p-8 md:p-12 text-center space-y-6">
            {/* Animated 404 Icon */}
            <div className="relative animate-bounce-in">
              <div className="inline-flex items-center justify-center w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-primary/10 to-accent/20 mb-4 animate-float">
                <FileQuestion className="w-12 h-12 md:w-16 md:h-16 text-primary" />
              </div>
            </div>

            {/* 404 Text with Gradient */}
            <div className="space-y-2 animate-slide-down">
              <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
                404
              </h1>
              <p className="text-xl md:text-2xl font-semibold text-foreground">
                Page Not Found
              </p>
            </div>

            {/* Description */}
            <div className="space-y-3 animate-slide-down" style={{ animationDelay: '0.1s' }}>
              <p className="text-sm md:text-base text-muted-foreground max-w-md mx-auto">
                The page you're looking for doesn't exist or has been moved to a new location.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 animate-slide-in" style={{ animationDelay: '0.2s' }}>
              <Button
                onClick={handleGoHome}
                className="gap-2 h-10 px-6"
                size="default"
              >
                <Home className="w-4 h-4" />
                Go to Home
              </Button>
              <Button
                onClick={handleGoBack}
                variant="outline"
                className="gap-2 h-10 px-6"
                size="default"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </Button>
            </div>


          </CardContent>
        </Card>

        {/* Footer Message */}
        <div className="text-center mt-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <p className="text-xs text-muted-foreground">
            If you believe this is an error, please contact support
          </p>
        </div>
      </div>
    </div>
  );
}
