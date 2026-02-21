"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Loader2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getIncidents, createIncident, Incident, timeAgo } from "@/lib/api";

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  // New incident form state
  const [newIncident, setNewIncident] = useState({
    title: "",
    description: "",
    severity: "SEV-2" as "SEV-1" | "SEV-2" | "SEV-3" | "SEV-4",
    status: "Active" as "Active" | "Mitigated" | "Resolved" | "Closed",
    service: "",
    assignee: "",
  });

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

  // Handle create incident
  const handleCreateIncident = async () => {
    if (!newIncident.title.trim()) {
      setError("Incident title is required");
      return;
    }

    try {
      setIsCreating(true);
      const createdIncident = await createIncident(newIncident);
      
      // Add the new incident to the list
      setIncidents([createdIncident, ...incidents]);
      
      // Reset form and close dialog
      setNewIncident({
        title: "",
        description: "",
        severity: "SEV-2",
        status: "Active",
        service: "",
        assignee: "",
      });
      setIsDialogOpen(false);
      setError(null);
    } catch (err) {
      console.error("Failed to create incident:", err);
      setError("Failed to create incident. Please try again.");
    } finally {
      setIsCreating(false);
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
          <Button disabled>
            <AlertTriangle className="mr-2 h-4 w-4" />
            Declare Incident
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
        
        <Button onClick={() => setIsDialogOpen(true)}>
          <AlertTriangle className="mr-2 h-4 w-4" />
          Declare Incident
        </Button>
      </div>

      {/* Create Incident Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Declare New Incident</h2>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none"
              >
                <span className="sr-only">Close</span>
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., API latency spike — p99 > 2s"
                  value={newIncident.title}
                  onChange={(e) => setNewIncident({...newIncident, title: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of the incident"
                  value={newIncident.description}
                  onChange={(e) => setNewIncident({...newIncident, description: e.target.value})}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="severity">Severity</Label>
                  <select
                    id="severity"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                    value={newIncident.severity}
                    onChange={(e) => setNewIncident({...newIncident, severity: e.target.value as any})}
                  >
                    <option value="SEV-1">SEV-1 (Critical)</option>
                    <option value="SEV-2">SEV-2 (High)</option>
                    <option value="SEV-3">SEV-3 (Medium)</option>
                    <option value="SEV-4">SEV-4 (Low)</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="service">Service</Label>
                  <Input
                    id="service"
                    placeholder="e.g., api-gateway"
                    value={newIncident.service}
                    onChange={(e) => setNewIncident({...newIncident, service: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assignee">Assignee</Label>
                <Input
                  id="assignee"
                  placeholder="Person responsible"
                  value={newIncident.assignee}
                  onChange={(e) => setNewIncident({...newIncident, assignee: e.target.value})}
                />
              </div>
            </div>
            
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateIncident}
                disabled={isCreating || !newIncident.title.trim()}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Incident
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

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
                No incidents found. Click "Declare Incident" to create one.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Integration Hint */}
      <div className="rounded-lg border border-border bg-secondary/20 p-4">
        <p className="text-sm text-muted-foreground">
          💡 Connect PagerDuty or Opsgenie to automatically import incidents.
        </p>
      </div>
    </div>
  );
}
