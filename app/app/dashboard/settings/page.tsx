import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your team, connectors, and preferences.
        </p>
      </div>

      {/* Team Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Team</CardTitle>
          <CardDescription>Manage your team profile and members.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="team-name">Team Name</Label>
            <Input id="team-name" placeholder="My DevOps Team" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="team-slug">Team Slug</Label>
            <Input id="team-slug" placeholder="my-devops-team" disabled />
          </div>
          <Button>Save Changes</Button>
        </CardContent>
      </Card>

      {/* Connectors */}
      <Card>
        <CardHeader>
          <CardTitle>Connectors</CardTitle>
          <CardDescription>
            Connect your incident management and documentation sources.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { name: "GitHub", status: "Not Connected" },
              { name: "Slack", status: "Not Connected" },
              { name: "PagerDuty", status: "Not Connected" },
              { name: "Prometheus", status: "Not Connected" },
            ].map((connector) => (
              <div
                key={connector.name}
                className="flex items-center justify-between rounded-lg border border-border p-4"
              >
                <div>
                  <p className="text-sm font-medium">{connector.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {connector.status}
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Connect
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible and destructive actions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive">Delete Team</Button>
        </CardContent>
      </Card>
    </div>
  );
}
