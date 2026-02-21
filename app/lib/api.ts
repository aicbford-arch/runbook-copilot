// API client for RunBook Co-Pilot backend services

const QUERY_API_URL = process.env.NEXT_PUBLIC_QUERY_API_URL || 'https://respectful-adaptation-production.up.railway.app';
const TIMELINE_API_URL = process.env.NEXT_PUBLIC_TIMELINE_API_URL || 'https://pleasant-healing-production-889f.up.railway.app';

export interface QueryRequest {
  question: string;
  mode?: 'query' | 'what-changed' | 'postmortem';
}

export interface QueryResponse {
  answer: string;
  sources: Array<{
    id: string;
    path?: string;
    type?: string;
    score: number;
  }>;
  confidence: number;
  mode: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  source: string;
  type: string;
  title: string;
  description?: string;
  metadata?: Record<string, any>;
}

export interface TimelineResponse {
  incidentId: string | null;
  service: string | null;
  range: {
    since: string;
    until: string;
  };
  counts: {
    total: number;
    bySource: Record<string, number>;
  };
  events: TimelineEvent[];
}

export interface Incident {
  id: string;
  title: string;
  severity: 'SEV-1' | 'SEV-2' | 'SEV-3' | 'SEV-4';
  status: 'Active' | 'Mitigated' | 'Resolved' | 'Closed';
  started: string; // ISO timestamp
  description?: string;
  service?: string;
  assignee?: string;
}

export interface Stats {
  openIncidents: number;
  runbooks: number;
  postmortems: number;
  uptime: number; // percentage
  recentActivity: TimelineEvent[];
}

// Query Engine API
export async function queryRunbooks(request: QueryRequest): Promise<QueryResponse> {
  try {
    const response = await fetch(`${QUERY_API_URL}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Query API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to query runbooks:', error);
    throw error;
  }
}

// Timeline API
export async function getTimeline(params?: {
  incidentId?: string;
  service?: string;
  since?: string;
  until?: string;
}): Promise<TimelineResponse> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.incidentId) queryParams.append('incidentId', params.incidentId);
    if (params?.service) queryParams.append('service', params.service);
    if (params?.since) queryParams.append('since', params.since);
    if (params?.until) queryParams.append('until', params.until);

    const url = `${TIMELINE_API_URL}/timeline${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Timeline API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch timeline:', error);
    throw error;
  }
}

// Mock incidents API (to be replaced with real API when available)
export async function getIncidents(): Promise<Incident[]> {
  // For now, return mock data
  // In a real implementation, this would call an incidents API
  return [
    {
      id: 'INC-042',
      title: 'API latency spike — p99 > 2s',
      severity: 'SEV-1',
      status: 'Active',
      started: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      description: 'API p99 latency increased beyond 2 seconds',
      service: 'api-gateway',
      assignee: 'John Doe',
    },
    {
      id: 'INC-041',
      title: 'Deployment rollback — auth-service v2.4.1',
      severity: 'SEV-2',
      status: 'Mitigated',
      started: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
      description: 'Authentication service deployment caused issues, rolled back',
      service: 'auth-service',
      assignee: 'Jane Smith',
    },
    {
      id: 'INC-040',
      title: 'Database connection pool exhaustion',
      severity: 'SEV-2',
      status: 'Active',
      started: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
      description: 'Database connection pool reached maximum connections',
      service: 'database',
      assignee: 'Bob Johnson',
    },
  ];
}

export async function createIncident(incident: Omit<Incident, 'id' | 'started'>): Promise<Incident> {
  // For now, simulate creating an incident
  // In a real implementation, this would POST to an incidents API
  const newIncident: Incident = {
    ...incident,
    id: `INC-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    started: new Date().toISOString(),
  };
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return newIncident;
}

export async function getStats(): Promise<Stats> {
  try {
    // Get timeline for recent activity
    const timeline = await getTimeline({
      since: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // Last 7 days
    });

    // For now, return mock stats with real timeline data
    // In a real implementation, these would come from dedicated stats endpoints
    return {
      openIncidents: 3, // Would come from incidents API
      runbooks: 24, // Would come from query engine or runbooks API
      postmortems: 12, // Would come from postmortems API
      uptime: 99.94, // Would come from monitoring API
      recentActivity: timeline.events.slice(0, 10), // Get latest 10 events
    };
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    // Return fallback stats
    return {
      openIncidents: 3,
      runbooks: 24,
      postmortems: 12,
      uptime: 99.94,
      recentActivity: [],
    };
  }
}

// Utility function to format time ago
export function timeAgo(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else {
    return `${diffDays}d ago`;
  }
}