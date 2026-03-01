"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import React from "react";

export function NotificationSettings() {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Settings Saved",
      description: "Your notification preferences have been updated.",
    });
  };

  return (
    <Card>
        <form onSubmit={handleSubmit}>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                Manage how you receive notifications from AgileWise.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="project-updates" className="text-base">
                        Project updates
                        </Label>
                        <p className="text-sm text-muted-foreground">
                        Receive emails about project milestones and status changes.
                        </p>
                    </div>
                    <Switch
                        id="project-updates"
                        aria-label="Project updates"
                        defaultChecked
                    />
                </div>

                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="chat-messages" className="text-base">
                        Chat Messages
                        </Label>
                        <p className="text-sm text-muted-foreground">
                        Receive notifications for new chat messages in your projects.
                        </p>
                    </div>
                    <Switch
                        id="chat-messages"
                        aria-label="Chat Messages"
                        defaultChecked
                    />
                </div>
                
                 <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="push-notifications" className="text-base">
                        Push Notifications
                        </Label>
                        <p className="text-sm text-muted-foreground">
                        Receive push notifications for real-time updates.
                        </p>
                    </div>
                    <Switch
                        id="push-notifications"
                        aria-label="Push Notifications"
                    />
                </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button type="submit">Save Changes</Button>
            </CardFooter>
      </form>
    </Card>
  );
}
