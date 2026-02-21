import { FileText, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const postmortems = [
  {
    id: "PM-018",
    title: "2024-01-15 — Auth Service Outage",
    status: "Published",
    incident: "INC-038",
    date: "Jan 15, 2024",
  },
  {
    id: "PM-017",
    title: "2024-01-10 — Payment Gateway Timeout",
    status: "Draft",
    incident: "INC-036",
    date: "Jan 10, 2024",
  },
  {
    id: "PM-016",
    title: "2024-01-03 — DNS Propagation Delay",
    status: "In Review",
    incident: "INC-033",
    date: "Jan 3, 2024",
  },
];

export default function PostmortemsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Postmortems</h1>
          <p className="text-sm text-muted-foreground">
            Auto-generated and manually authored incident postmortems.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Generate Postmortem
        </Button>
      </div>

      <div className="space-y-4">
        {postmortems.map((pm) => (
          <Card
            key={pm.id}
            className="cursor-pointer transition-colors hover:border-primary/30"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <CardTitle className="text-base">{pm.title}</CardTitle>
              </div>
              <Badge
                variant={pm.status === "Published" ? "success" : "outline"}
              >
                {pm.status}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{pm.id}</span>
                <span>Linked to {pm.incident}</span>
                <span>{pm.date}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
