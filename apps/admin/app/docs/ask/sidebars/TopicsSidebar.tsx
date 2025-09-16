'use client';

import { Card, Badge, Button, ScrollArea, Input } from '@synteraiq/design-system';
import { 
    MessageSquare, 
    Lightbulb, 
    Wrench, 
    Shield, 
    Activity, 
    Eye, 
    Settings, 
    AlertTriangle, 
    FileCheck, 
    Zap,
    Search,
    Hash,
    TrendingUp,
    Users
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Topic data with icons and document counts
const mockTopics = [
    { 
        id: 1, 
        name: 'ATC Communication & Coordination', 
        count: 15, 
        icon: <MessageSquare className="h-4 w-4" />,
        description: 'Procedures for ATC coordination and communication protocols',
        trending: true
    },
    { 
        id: 2, 
        name: 'Runway & Taxiway Lighting', 
        count: 28, 
        icon: <Lightbulb className="h-4 w-4" />,
        description: 'AGL systems for runway and taxiway illumination',
        trending: false
    },
    { 
        id: 3, 
        name: 'Maintenance Procedures', 
        count: 35, 
        icon: <Wrench className="h-4 w-4" />,
        description: 'Regular and preventive maintenance guidelines',
        trending: true
    },
    { 
        id: 4, 
        name: 'Safety & Risk Assessment', 
        count: 22, 
        icon: <Shield className="h-4 w-4" />,
        description: 'Safety protocols and risk mitigation strategies',
        trending: false
    },
    { 
        id: 5, 
        name: 'Calibration & Testing', 
        count: 18, 
        icon: <Activity className="h-4 w-4" />,
        description: 'Equipment calibration and testing procedures',
        trending: false
    },
    { 
        id: 6, 
        name: 'Low Visibility Operations', 
        count: 12, 
        icon: <Eye className="h-4 w-4" />,
        description: 'CAT II/III operations and LVO procedures',
        trending: true
    },
    { 
        id: 7, 
        name: 'Asset Management', 
        count: 8, 
        icon: <Settings className="h-4 w-4" />,
        description: 'Equipment lifecycle and asset tracking',
        trending: false
    },
    { 
        id: 8, 
        name: 'Emergency Procedures', 
        count: 14, 
        icon: <AlertTriangle className="h-4 w-4" />,
        description: 'Emergency response and escalation protocols',
        trending: false
    },
    { 
        id: 9, 
        name: 'Inspection & Monitoring', 
        count: 19, 
        icon: <FileCheck className="h-4 w-4" />,
        description: 'Routine inspection and monitoring guidelines',
        trending: false
    },
    { 
        id: 10, 
        name: 'Electrical Systems', 
        count: 24, 
        icon: <Zap className="h-4 w-4" />,
        description: 'Electrical infrastructure and power systems',
        trending: true
    }
];

export function TopicsSidebar() {
    const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    // Filter topics based on search
    const filteredTopics = mockTopics.filter(topic =>
        topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Separate trending and regular topics
    const trendingTopics = filteredTopics.filter(t => t.trending);
    const regularTopics = filteredTopics.filter(t => !t.trending);

    const handleTopicClick = (topicId: number) => {
        setSelectedTopic(topicId === selectedTopic ? null : topicId);
        // In a real implementation, this would filter documents by topic
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b bg-background">
                <div className="flex items-center gap-2 mb-1">
                    <Hash className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">
                        Browse by Topics
                    </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                    Explore documents by category
                </p>
            </div>

            {/* Search */}
            <div className="px-4 py-3 border-b bg-muted/20">
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search topics..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 h-8 text-xs bg-background"
                    />
                </div>
            </div>

            {/* Topics List */}
            <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                    {/* Trending Topics */}
                    {trendingTopics.length > 0 && (
                        <div>
                            <div className="flex items-center gap-1.5 mb-2">
                                <TrendingUp className="h-3.5 w-3.5 text-primary" />
                                <span className="text-xs font-medium text-foreground">
                                    Trending Topics
                                </span>
                            </div>
                            <div className="space-y-2">
                                {trendingTopics.map((topic) => (
                                    <Card
                                        key={topic.id}
                                        className={`p-3 cursor-pointer hover:bg-accent/30 transition-all duration-200 ${
                                            selectedTopic === topic.id ? 'ring-2 ring-primary bg-accent/20' : ''
                                        }`}
                                        onClick={() => handleTopicClick(topic.id)}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`p-1.5 rounded-lg ${
                                                selectedTopic === topic.id ? 'bg-primary/20' : 'bg-muted'
                                            }`}>
                                                {topic.icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h4 className="text-sm font-medium text-foreground">
                                                        {topic.name}
                                                    </h4>
                                                    <Badge variant="secondary" className="text-xs h-5">
                                                        {topic.count}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                                    {topic.description}
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Regular Topics */}
                    {regularTopics.length > 0 && (
                        <div>
                            {trendingTopics.length > 0 && (
                                <div className="flex items-center gap-1.5 mb-2">
                                    <Users className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-xs font-medium text-foreground">
                                        All Topics
                                    </span>
                                </div>
                            )}
                            <div className="space-y-2">
                                {regularTopics.map((topic) => (
                                    <Card
                                        key={topic.id}
                                        className={`p-3 cursor-pointer hover:bg-accent/30 transition-all duration-200 ${
                                            selectedTopic === topic.id ? 'ring-2 ring-primary bg-accent/20' : ''
                                        }`}
                                        onClick={() => handleTopicClick(topic.id)}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`p-1.5 rounded-lg ${
                                                selectedTopic === topic.id ? 'bg-primary/20' : 'bg-muted'
                                            }`}>
                                                {topic.icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h4 className="text-sm font-medium text-foreground">
                                                        {topic.name}
                                                    </h4>
                                                    <Badge variant="secondary" className="text-xs h-5">
                                                        {topic.count}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                                    {topic.description}
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* No results */}
                    {filteredTopics.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <Search className="h-8 w-8 text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">
                                No topics found
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Try adjusting your search terms
                            </p>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Footer Stats */}
            <div className="p-4 border-t bg-muted/10">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{mockTopics.length} topics</span>
                    <span>{mockTopics.reduce((sum, t) => sum + t.count, 0)} documents</span>
                </div>
            </div>
        </div>
    );
}