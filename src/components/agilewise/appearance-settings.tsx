"use client";

import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Check, Laptop, Moon, Sun } from "lucide-react";
import { Button } from "../ui/button";

const themes = [
    { name: "default", color: "hsl(225 100% 65%)" },
    { name: "green", color: "hsl(145 65% 45%)" },
    { name: "orange", color: "hsl(25 95% 53%)" },
    { name: "rose", color: "hsl(347 80% 60%)" },
    { name: "violet", color: "hsl(262 85% 65%)" },
];

export function AppearanceSettings() {
    const { theme, setTheme, mode, setMode } = useTheme();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                <div className="space-y-4">
                    <p className="text-sm font-medium">Mode</p>
                    <div className="grid grid-cols-3 gap-4">
                        <Button variant={mode === 'light' ? 'default' : 'outline'} onClick={() => setMode('light')}>
                            <Sun className="mr-2 h-4 w-4" />
                            Light
                        </Button>
                        <Button variant={mode === 'dark' ? 'default' : 'outline'} onClick={() => setMode('dark')}>
                            <Moon className="mr-2 h-4 w-4" />
                            Dark
                        </Button>
                        <Button variant={mode === 'system' ? 'default' : 'outline'} onClick={() => setMode('system')}>
                            <Laptop className="mr-2 h-4 w-4" />
                            System
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    <p className="text-sm font-medium">Theme</p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                        {themes.map((t) => (
                            <div key={t.name} className="space-y-2">
                                <button
                                    onClick={() => setTheme(t.name as any)}
                                    className={cn(
                                        "w-full h-16 rounded-lg border-2 flex items-center justify-center",
                                        theme === t.name ? "border-primary" : "border-transparent"
                                    )}
                                    style={{ backgroundColor: t.color }}
                                >
                                    {theme === t.name && <Check className="h-6 w-6 text-primary-foreground" />}
                                </button>
                                <p className="text-sm text-center capitalize">{t.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
