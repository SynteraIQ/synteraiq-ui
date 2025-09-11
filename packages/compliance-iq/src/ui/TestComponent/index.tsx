import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@synteraiq/design-system";
import { useState } from "react";

export const TestComponent = () => {
    const [switchEnabled, setSwitchEnabled] = useState(false);


    return (
        <div className="p-6 space-y-6 max-w-4xl mx-auto">
            {/* Hero Section */}
            <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                        Test Component Showcase
                    </CardTitle>
                    <CardDescription className="text-muted-foreground mt-2">
                        Demonstrating Tailwind CSS and Shadcn components
                    </CardDescription>
                </CardHeader>
            </Card>


            {/* Footer Card */}
            <Card className="border-dashed">
                <CardContent className="pt-6">
                    <div className="text-center text-sm text-muted-foreground">
                        <p>Built with Tailwind CSS and Shadcn UI</p>
                        <p className="mt-1">
                            Switch is {switchEnabled ? (
                                <span className="text-green-600 font-medium">Enabled ✓</span>
                            ) : (
                                <span className="text-muted-foreground">Disabled</span>
                            )}
                        </p>
                        <Button onClick={() => setSwitchEnabled(!switchEnabled)} variant="default">Toggle Switch</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}