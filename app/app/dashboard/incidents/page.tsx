"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getIncidents, Incident, timeAgo } from "@/lib/api";

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch incidents
  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getIncidents();
      setIncidents(data);
    } catch (err) {
      console.error("Failed to fetch incidents:", err);
      setError("Failed to load incidents. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchIncidents();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
            <p className="text-sm text-muted-foreground">
              Track, investigate, and resolve incidents.
            </p>
          </div>
          <Button variant="outline" disabled title="Incident data syncs automatically from the Timeline API">
            <AlertTriangle className="mr-2 h-4 w-4" />
            Syncing Timeline
          </Button>
        </div>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading incidents...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
          <p className="text-sm text-muted-foreground">
            Track, investigate, and resolve incidents.
          </p>
        </div>
        
        <Button variant="outline" disabled title="Incident creation is managed via the backend Timeline API">
          <AlertTriangle className="mr-2 h-4 w-4" />
          Managed via API
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {/* Incidents List */}
      <div className="space-y-4">
        {incidents.length > 0 ? (
          incidents.map((incident) => (
            <Card key={incident.id} className="transition-colors hover:border-primary/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-base">{incident.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      incident.severity === "SEV-1" ? "default" : "outline"
                    }
                    className={
                      incident.severity === "SEV-1"
                        ? "bg-red-500/15 text-red-300 border-transparent"
                        : ""
                    }
                  >
                    {incident.severity}
                  </Badge>
                  <Badge
                    variant={
                      incident.status === "Active" ? "default" : "success"
                    }
                  >
                    {incident.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{incident.id}</span>
                    <span>Started {timeAgo(incident.started)}</span>
                    {incident.service && <span>• {incident.service}</span>}
                    {incident.assignee && <span>• Assigned to {incident.assignee}</span>}
                  </div>
                  {incident.description && (
                    <p className="text-sm text-muted-foreground">
                      {incident.description}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="flex items-center justify-center rounded-lg border border-dashed border-border p-8">
            <div className="text-center">
              <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                No incidents were returned by the Timeline API for this window.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Integration Hint */}
      <div className="rounded-lg border border-border bg-secondary/20 p-4">
        <p className="text-sm text-muted-foreground">
          💡 Incidents are hydrated from the Incident Timeline API. Extend the lookback window or wire up PagerDuty/Opsgenie connectors to surface more history.
        </p>
      </div>
    </div>
  );
}
