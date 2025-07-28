"use client";

import React, { useState } from 'react';
import { 
  Button, 
  Input, 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter,
  designTokens 
} from '../index';

// Simple icons for demo
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.35-4.35"/>
  </svg>
);

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="m22 7-10 5L2 7"/>
  </svg>
);

/**
 * Design System Showcase
 * 
 * Interactive showcase of all design system components and tokens.
 * This can be used by UX designers and developers to understand available components.
 */
export default function DesignSystemShowcase() {
  const [darkMode, setDarkMode] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState(false);

  const handleButtonClick = () => {
    setButtonLoading(true);
    setTimeout(() => setButtonLoading(false), 2000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setInputError(e.target.value.length > 0 && e.target.value.length < 3);
  };

  return (
    <div className={`min-h-screen transition-colors ${darkMode ? 'dark' : ''}`}>
      <div className="bg-background text-foreground">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">SynterAIQ Design System</h1>
                <p className="text-muted-foreground">Interactive component showcase</p>
              </div>
              <Button
                variant="outline"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? '🌞' : '🌙'} Toggle Theme
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-6 py-8 space-y-12">
          {/* Design Tokens */}
          <section>
            <h2 className="text-3xl font-semibold mb-6">Design Tokens</h2>
            
            {/* Colors */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Color Palette</CardTitle>
                <CardDescription>
                  Primary brand colors and semantic color system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Primary Colors */}
                <div>
                  <h4 className="font-medium mb-3">Primary Colors</h4>
                  <div className="grid grid-cols-5 gap-3">
                    {[100, 300, 500, 700, 900].map((shade) => (
                      <div key={shade} className="text-center">
                        <div 
                          className="w-full h-16 rounded-lg mb-2 border"
                          style={{ backgroundColor: `hsl(${designTokens.colors.primary[shade as keyof typeof designTokens.colors.primary]})` }}
                        />
                        <code className="text-sm text-muted-foreground">primary.{shade}</code>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Semantic Colors */}
                <div>
                  <h4 className="font-medium mb-3">Semantic Colors</h4>
                  <div className="grid grid-cols-4 gap-3">
                    {Object.entries(designTokens.colors.semantic).map(([name, color]) => (
                      <div key={name} className="text-center">
                        <div 
                          className="w-full h-16 rounded-lg mb-2 border"
                          style={{ backgroundColor: `hsl(${color})` }}
                        />
                        <code className="text-sm text-muted-foreground">{name}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Typography */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Typography</CardTitle>
                <CardDescription>
                  Font sizes, weights, and spacing system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-xs">Extra Small Text (12px)</div>
                <div className="text-sm">Small Text (14px)</div>
                <div className="text-base">Base Text (16px)</div>
                <div className="text-lg">Large Text (18px)</div>
                <div className="text-xl">Extra Large Text (20px)</div>
                <div className="text-2xl">2XL Text (24px)</div>
                <div className="text-3xl">3XL Text (30px)</div>
                
                <div className="pt-4 space-y-2">
                  <div className="font-normal">Normal Weight (400)</div>
                  <div className="font-medium">Medium Weight (500)</div>
                  <div className="font-semibold">Semibold Weight (600)</div>
                  <div className="font-bold">Bold Weight (700)</div>
                </div>
              </CardContent>
            </Card>

            {/* Spacing */}
            <Card>
              <CardHeader>
                <CardTitle>Spacing Scale</CardTitle>
                <CardDescription>
                  4px-based spacing system for consistent layouts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[1, 2, 3, 4, 6, 8, 12, 16].map((space) => (
                    <div key={space} className="flex items-center gap-4">
                      <code className="text-sm w-12">space-{space}</code>
                      <div 
                        className="bg-primary h-4 rounded"
                        style={{ width: `${space * 0.25}rem` }}
                      />
                      <span className="text-sm text-muted-foreground">
                        {space * 0.25}rem ({space * 4}px)
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Components */}
          <section>
            <h2 className="text-3xl font-semibold mb-6">Components</h2>

            {/* Buttons */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Buttons</CardTitle>
                <CardDescription>
                  Interactive buttons with various states and variants
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Button Variants */}
                <div>
                  <h4 className="font-medium mb-3">Variants</h4>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="default">Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Link</Button>
                    <Button variant="destructive">Destructive</Button>
                  </div>
                </div>

                {/* Button Sizes */}
                <div>
                  <h4 className="font-medium mb-3">Sizes</h4>
                  <div className="flex items-center flex-wrap gap-3">
                    <Button size="sm">Small</Button>
                    <Button size="default">Default</Button>
                    <Button size="lg">Large</Button>
                    <Button size="icon">
                      <UserIcon />
                    </Button>
                  </div>
                </div>

                {/* Button States */}
                <div>
                  <h4 className="font-medium mb-3">States</h4>
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      loading={buttonLoading}
                      onClick={handleButtonClick}
                    >
                      {buttonLoading ? 'Loading...' : 'Click for Loading'}
                    </Button>
                    <Button disabled>Disabled</Button>
                    <Button startIcon={<UserIcon />}>With Start Icon</Button>
                    <Button endIcon={<MailIcon />}>With End Icon</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Inputs */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Inputs</CardTitle>
                <CardDescription>
                  Form inputs with validation states and icons
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Input Variants */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="Default Input"
                    placeholder="Enter text..."
                  />
                  <Input 
                    variant="filled"
                    label="Filled Input"
                    placeholder="Filled variant..."
                  />
                  <Input 
                    variant="ghost"
                    label="Ghost Input"
                    placeholder="Ghost variant..."
                  />
                  <Input 
                    startIcon={<SearchIcon />}
                    label="With Start Icon"
                    placeholder="Search..."
                  />
                </div>

                {/* Input Sizes */}
                <div>
                  <h4 className="font-medium mb-3">Sizes</h4>
                  <div className="space-y-3">
                    <Input size="sm" placeholder="Small input" />
                    <Input size="default" placeholder="Default input" />
                    <Input size="lg" placeholder="Large input" />
                  </div>
                </div>

                {/* Input States */}
                <div>
                  <h4 className="font-medium mb-3">States</h4>
                  <div className="space-y-3">
                    <Input 
                      label="Validation Example"
                      value={inputValue}
                      onChange={handleInputChange}
                      error={inputError}
                      helperText={inputError ? "Must be at least 3 characters" : "Type something..."}
                      placeholder="Type to see validation"
                    />
                    <Input 
                      disabled
                      placeholder="Disabled input"
                      helperText="This input is disabled"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cards */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Cards</CardTitle>
                <CardDescription>
                  Flexible containers for organizing content
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Card Variants */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card variant="default">
                    <CardHeader>
                      <CardTitle>Default Card</CardTitle>
                      <CardDescription>Standard card styling</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        This is a default card with standard styling and shadow.
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Button size="sm">Action</Button>
                    </CardFooter>
                  </Card>

                  <Card variant="outlined">
                    <CardHeader>
                      <CardTitle>Outlined Card</CardTitle>
                      <CardDescription>Card with prominent border</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        This card uses a thicker border for emphasis.
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" size="sm">Action</Button>
                    </CardFooter>
                  </Card>

                  <Card variant="elevated">
                    <CardHeader>
                      <CardTitle>Elevated Card</CardTitle>
                      <CardDescription>Card with enhanced shadow</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        This card has a more prominent shadow for elevation.
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Button variant="secondary" size="sm">Action</Button>
                    </CardFooter>
                  </Card>

                  <Card variant="interactive">
                    <CardHeader>
                      <CardTitle>Interactive Card</CardTitle>
                      <CardDescription>Clickable card with hover effects</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        This card responds to hover interactions.
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Button variant="ghost" size="sm">Action</Button>
                    </CardFooter>
                  </Card>
                </div>

                {/* Card with different padding */}
                <div>
                  <h4 className="font-medium mb-3">Padding Variants</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card padding="sm">
                      <CardTitle>Small Padding</CardTitle>
                      <CardContent>Compact card layout</CardContent>
                    </Card>
                    <Card padding="default">
                      <CardTitle>Default Padding</CardTitle>
                      <CardContent>Standard card layout</CardContent>
                    </Card>
                    <Card padding="lg">
                      <CardTitle>Large Padding</CardTitle>
                      <CardContent>Spacious card layout</CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Usage Examples */}
          <section>
            <h2 className="text-3xl font-semibold mb-6">Usage Examples</h2>
            
            <Card>
              <CardHeader>
                <CardTitle>Login Form Example</CardTitle>
                <CardDescription>
                  Real-world example combining multiple components
                </CardDescription>
              </CardHeader>
              <CardContent className="max-w-md">
                <div className="space-y-4">
                  <Input 
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    startIcon={<MailIcon />}
                  />
                  <Input 
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                  />
                  <div className="flex gap-2 pt-2">
                    <Button className="flex-1">
                      Sign In
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Sign Up
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t bg-card mt-12">
          <div className="container mx-auto px-6 py-8">
            <div className="text-center text-muted-foreground">
              <p>SynterAIQ Design System v1.0.0</p>
              <p className="text-sm mt-2">
                Built for consistent, accessible, and beautiful user experiences
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}