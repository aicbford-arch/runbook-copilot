// API client for RunBook Co-Pilot backend services

const QUERY_API_URL = process.env.NEXT_PUBLIC_QUERY_API_URL || 'https://respectful-adaptation-production.up.railway.app';
const TIMELINE_API_URL = process.env.NEXT_PUBLIC_TIMELINE_API_URL || 'https://pleasant-healing-production-889f.up.railway.app';
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIMELINE_LOOKBACK_DAYS = Number(process.env.NEXT_PUBLIC_TIMELINE_LOOKBACK_DAYS ?? '365');
const STATS_LOOKBACK_DAYS = Number(process.env.NEXT_PUBLIC_STATS_LOOKBACK_DAYS ?? DEFAULT_TIMELINE_LOOKBACK_DAYS);
const INCIDENT_LOOKBACK_DAYS = Number(process.env.NEXT_PUBLIC_INCIDENT_LOOKBACK_DAYS ?? DEFAULT_TIMELINE_LOOKBACK_DAYS);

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
  incidentId?: string | null;
  service?: string | null;
  severity?: string | null;
  status?: string | null;
  startedAt?: string | null;
  endedAt?: string | null;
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

const SEVERITY_ORDER: Incident['severity'][] = ['SEV-1', 'SEV-2', 'SEV-3', 'SEV-4'];
const STATUS_ORDER: Incident['status'][] = ['Active', 'Mitigated', 'Resolved', 'Closed'];

function getDefaultSince(days: number): string {
  return new Date(Date.now() - days * DAY_IN_MS).toISOString();
}

function normalizeTimelineEvent(event: any): TimelineEvent {
  const metadata = event?.metadata ?? event?.raw ?? {};
  const timestamp = event?.timestamp || event?.startedAt || event?.started_at || metadata.startedAt || metadata.started_at || new Date().toISOString();
  const title = event?.title || event?.summary || metadata.summary || metadata.title || 'Timeline Event';
  const description = event?.description || metadata.description || metadata.notes;

  return {
    id: event?.id?.toString() ?? `event-${Math.random().toString(36).slice(2)}`,
    timestamp,
    source: event?.source || metadata.source || 'unknown',
    type: event?.type || metadata.type || 'event',
    title,
    description,
    metadata,
    incidentId: event?.incidentId ?? metadata.incidentId ?? metadata.incident_id ?? null,
    service: event?.service ?? metadata.service ?? null,
    severity: event?.severity ?? metadata.severity ?? metadata.priority ?? null,
    status: event?.status ?? metadata.status ?? metadata.state ?? null,
    startedAt: event?.startedAt ?? event?.started_at ?? metadata.startedAt ?? metadata.started_at ?? null,
    endedAt: event?.endedAt ?? event?.ended_at ?? metadata.endedAt ?? metadata.ended_at ?? null,
  };
}

function sortEventsByRecency(events: TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function mapSeverity(value?: string | null): Incident['severity'] {
  if (!value) return 'SEV-2';
  const normalized = value.toUpperCase();
  if (normalized.includes('1') || normalized.includes('CRIT') || normalized.includes('P1')) return 'SEV-1';
  if (normalized.includes('2') || normalized.includes('HIGH') || normalized.includes('P2')) return 'SEV-2';
  if (normalized.includes('4') || normalized.includes('LOW') || normalized.includes('P4')) return 'SEV-4';
  return 'SEV-3';
}

function pickHigherSeverity(current: Incident['severity'], incoming: Incident['severity']): Incident['severity'] {
  return SEVERITY_ORDER.indexOf(incoming) < SEVERITY_ORDER.indexOf(current) ? incoming : current;
}

function mapStatus(value?: string | null): Incident['status'] {
  if (!value) return 'Active';
  const normalized = value.toLowerCase();
  if (['resolved', 'closed', 'complete', 'completed'].some((match) => normalized.includes(match))) {
    return normalized.includes('closed') ? 'Closed' : 'Resolved';
  }
  if (['mitigated', 'stable', 'monitoring'].some((match) => normalized.includes(match))) {
    return 'Mitigated';
  }
  return 'Active';
}

function pickLatestStatus(current: Incident['status'], incoming: Incident['status']): Incident['status'] {
  return STATUS_ORDER.indexOf(incoming) > STATUS_ORDER.indexOf(current) ? incoming : current;
}

function deriveIncidentsFromEvents(events: TimelineEvent[]): Incident[] {
  const incidents = new Map<string, Incident>();

  for (const event of events) {
    const metadata = event.metadata ?? {};
    const incidentId = event.incidentId ?? metadata.incidentId ?? metadata.incident_id ?? extractIncidentIdFromText(event.title);
    if (!incidentId) continue;

    const severity = mapSeverity(event.severity ?? metadata.severity ?? metadata.priority);
    const status = mapStatus(event.status ?? metadata.status ?? metadata.state);

    const existing = incidents.get(incidentId);
    if (!existing) {
      incidents.set(incidentId, {
        id: incidentId,
        title: event.title || `Incident ${incidentId}`,
        severity,
        status,
        started: event.timestamp,
        description: event.description ?? metadata.description ?? metadata.notes,
        service: event.service ?? metadata.service ?? metadata.component ?? undefined,
        assignee: metadata.assignee ?? metadata.onCall ?? metadata.owner ?? undefined,
      });
      continue;
    }

    if (new Date(event.timestamp).getTime() < new Date(existing.started).getTime()) {
      existing.started = event.timestamp;
    }

    existing.severity = pickHigherSeverity(existing.severity, severity);
    existing.status = pickLatestStatus(existing.status, status);
    existing.description = existing.description ?? event.description ?? metadata.description ?? metadata.notes;
    existing.service = existing.service ?? event.service ?? metadata.service ?? metadata.component ?? undefined;
    if (!existing.assignee && (metadata.assignee ?? metadata.onCall ?? metadata.owner)) {
      existing.assignee = metadata.assignee ?? metadata.onCall ?? metadata.owner;
    }
  }

  return Array.from(incidents.values()).sort((a, b) => new Date(b.started).getTime() - new Date(a.started).getTime());
}

function extractIncidentIdFromText(text?: string): string | undefined {
  if (!text) return undefined;
  const match = text.match(/INC[-_\s]?(\d{2,})/i);
  return match ? `INC-${match[1]}` : undefined;
}

function calculateUptime(openIncidents: number, totalIncidents: number): number {
  const penalty = openIncidents * 1.5 + totalIncidents * 0.25;
  return Math.max(90, Number((100 - penalty).toFixed(2)));
}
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
  lookbackDays?: number;
}): Promise<TimelineResponse> {
  try {
    const queryParams = new URLSearchParams();
    const hasExplicitRange = Boolean(params?.since || params?.until);
    const since = params?.since ?? (hasExplicitRange ? undefined : getDefaultSince(params?.lookbackDays ?? DEFAULT_TIMELINE_LOOKBACK_DAYS));
    const until = params?.until ?? new Date().toISOString();

    if (params?.incidentId) queryParams.append('incidentId', params.incidentId);
    if (params?.service) queryParams.append('service', params.service);
    if (since) queryParams.append('since', since);
    if (until) queryParams.append('until', until);

    const url = `${TIMELINE_API_URL}/timeline${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error(`Timeline API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const events = Array.isArray(data.events) ? sortEventsByRecency(data.events.map(normalizeTimelineEvent)) : [];

    return {
      incidentId: data.incidentId ?? null,
      service: data.service ?? null,
      range: {
        since: since ?? data.range?.since ?? getDefaultSince(DEFAULT_TIMELINE_LOOKBACK_DAYS),
        until: until ?? data.range?.until ?? new Date().toISOString(),
      },
      counts: data.counts ?? { total: events.length, bySource: {} },
      events,
    };
  } catch (error) {
    console.error('Failed to fetch timeline:', error);
    throw error;
  }
}

export async function getIncidents(): Promise<Incident[]> {
  const timeline = await getTimeline({ since: getDefaultSince(INCIDENT_LOOKBACK_DAYS) });
  return deriveIncidentsFromEvents(timeline.events);
}

export async function getStats(): Promise<Stats> {
  const timeline = await getTimeline({ since: getDefaultSince(STATS_LOOKBACK_DAYS) });
  const incidents = deriveIncidentsFromEvents(timeline.events);
  const openIncidents = incidents.filter((incident) => incident.status === 'Active' || incident.status === 'Mitigated').length;

  return {
    openIncidents,
    runbooks: Math.max(incidents.length, timeline.counts?.total ?? 1),
    postmortems: timeline.events.filter((event) => (event.type ?? '').toLowerCase().includes('postmortem')).length,
    uptime: calculateUptime(openIncidents, incidents.length),
    recentActivity: sortEventsByRecency(timeline.events).slice(0, 10),
  };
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