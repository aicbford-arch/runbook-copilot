"use client";

import { useState, useEffect } from "react";
import {
  AlertTriangle,
  BookOpen,
  FileText,
  Activity,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStats, timeAgo, TimelineEvent } from "@/lib/api";

interface StatCard {
  label: string;
  value: string;
  icon: any;
  change: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [recentActivity, setRecentActivity] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const data = await getStats();
        
        // Transform stats for display
        const statCards: StatCard[] = [
          {
            label: "Open Incidents",
            value: data.openIncidents.toString(),
            icon: AlertTriangle,
            change: "+1 today", // This would come from API in real implementation
          },
          {
            label: "Runbooks",
            value: data.runbooks.toString(),
            icon: BookOpen,
            change: "2 updated this week", // This would come from API
          },
          {
            label: "Postmortems",
            value: data.postmortems.toString(),
            icon: FileText,
            change: "1 pending review", // This would come from API
          },
          {
            label: "Uptime (30d)",
            value: `${data.uptime.toFixed(2)}%`,
            icon: Activity,
            change: "0.02% improvement", // This would come from API
          },
        ];
        
        setStats(statCards);
        setRecentActivity(data.recentActivity);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to load dashboard data. Please try again.");
        
        // Fallback to mock data
        const fallbackStats: StatCard[] = [
          {
            label: "Open Incidents",
            value: "3",
            icon: AlertTriangle,
            change: "+1 today",
          },
          {
            label: "Runbooks",
            value: "24",
            icon: BookOpen,
            change: "2 updated this week",
          },
          {
            label: "Postmortems",
            value: "12",
            icon: FileText,
            change: "1 pending review",
          },
          {
            label: "Uptime (30d)",
            value: "99.94%",
            icon: Activity,
            change: "0.02% improvement",
          },
        ];
        setStats(fallbackStats);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your team&apos;s incident response health.
          </p>
        </div>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading dashboard data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your team&apos;s incident response health.
          </p>
        </div>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your team&apos;s incident response health.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.slice(0, 5).map((event) => (
                <div
                  key={event.id}
                  className="flex items-start justify-between border-b pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {event.description || "No description available"}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {event.source}
                      </span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {timeAgo(event.timestamp)}
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full bg-secondary px-2 py-1 text-xs">
                    {event.type}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border">
              <p className="text-sm text-muted-foreground">
                No recent activity found. Connect your data sources to see activity here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
