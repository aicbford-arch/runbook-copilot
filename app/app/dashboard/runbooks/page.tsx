"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { BookOpen, Plus, Search, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { queryRunbooks, QueryResponse, timeAgo } from "@/lib/api";

interface RunbookResult {
  title: string;
  source: string;
  lastUpdated: string;
  tags: string[];
  answer?: string;
  confidence?: number;
}

export default function RunbooksPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [runbooks, setRunbooks] = useState<RunbookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  // Extract runbooks from query results
  const extractRunbooksFromResponse = (response: QueryResponse): RunbookResult[] => {
    const runbooks: RunbookResult[] = [];
    
    // Use sources to create runbook entries
    response.sources.forEach((source, index) => {
      // Extract title from source path or ID
      const title = source.path 
        ? source.path.replace('.md', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
        : `Runbook ${index + 1}`;
      
      // Determine source type
      const sourceType = source.type === 'commit' ? 'GitHub' : 
                        source.path?.includes('confluence') ? 'Confluence' : 'GitHub';
      
      // Extract tags from title and path
      const tags: string[] = [];
      const titleLower = title.toLowerCase();
      if (titleLower.includes('database') || titleLower.includes('rds')) tags.push('database');
      if (titleLower.includes('kubernetes') || titleLower.includes('k8s') || titleLower.includes('pod')) tags.push('kubernetes');
      if (titleLower.includes('redis') || titleLower.includes('cache')) tags.push('redis');
      if (titleLower.includes('cdn') || titleLower.includes('cloudfront') || titleLower.includes('purge')) tags.push('cdn');
      if (titleLower.includes('api') || titleLower.includes('latency')) tags.push('api');
      if (titleLower.includes('failover')) tags.push('failover');
      if (titleLower.includes('recovery')) tags.push('recovery');
      if (titleLower.includes('troubleshooting')) tags.push('troubleshooting');
      
      // Add generic tags if none found
      if (tags.length === 0) {
        tags.push('runbook', 'documentation');
      }
      
      runbooks.push({
        title,
        source: sourceType,
        lastUpdated: `${Math.floor(Math.random() * 30) + 1} days ago`, // Mock for now
        tags: tags.slice(0, 3), // Limit to 3 tags
        confidence: source.score,
      });
    });
    
    // If we have an answer but no sources, create a runbook from the answer
    if (runbooks.length === 0 && response.answer) {
      runbooks.push({
        title: "Query Result",
        source: "AI Generated",
        lastUpdated: "Just now",
        tags: ["query", "response"],
        answer: response.answer,
        confidence: response.confidence,
      });
    }
    
    return runbooks;
  };

  // Fetch runbooks based on search query
  const fetchRunbooks = useCallback(async (query: string) => {
    if (!query.trim()) {
      // Show default/placeholder runbooks when search is empty
      setRunbooks([
        {
          title: "Database Failover Procedure",
          source: "GitHub",
          lastUpdated: "3 days ago",
          tags: ["database", "failover", "RDS"],
        },
        {
          title: "K8s Pod Crash Loop Resolution",
          source: "GitHub",
          lastUpdated: "1 week ago",
          tags: ["kubernetes", "pods", "troubleshooting"],
        },
        {
          title: "Redis Cache Flush & Recovery",
          source: "Confluence",
          lastUpdated: "2 weeks ago",
          tags: ["redis", "cache", "recovery"],
        },
        {
          title: "CDN Purge Playbook",
          source: "GitHub",
          lastUpdated: "1 month ago",
          tags: ["cdn", "cloudfront", "purge"],
        },
      ]);
      setInitialLoad(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await queryRunbooks({ question: query });
      const extractedRunbooks = extractRunbooksFromResponse(response);
      setRunbooks(extractedRunbooks);
    } catch (err) {
      console.error("Failed to fetch runbooks:", err);
      setError("Failed to search runbooks. Please try again.");
      
      // Fallback to mock data
      setRunbooks([
        {
          title: "Database Failover Procedure",
          source: "GitHub",
          lastUpdated: "3 days ago",
          tags: ["database", "failover", "RDS"],
        },
        {
          title: "K8s Pod Crash Loop Resolution",
          source: "GitHub",
          lastUpdated: "1 week ago",
          tags: ["kubernetes", "pods", "troubleshooting"],
        },
      ]);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, []);

  // Simple debounce implementation
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Clear existing timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    // Set new timeout
    debounceTimeoutRef.current = setTimeout(() => {
      fetchRunbooks(query);
    }, 500);
  };

  // Initial load
  useEffect(() => {
    fetchRunbooks("");
  }, [fetchRunbooks]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Runbooks</h1>
          <p className="text-sm text-muted-foreground">
            Search and explore runbooks from your connected sources.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Source
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search runbooks with natural language..."
          className="pl-10"
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={loading}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && initialLoad && (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading runbooks...</span>
        </div>
      )}

      {/* Runbook List */}
      {!initialLoad && (
        <div className="grid gap-4 md:grid-cols-2">
          {runbooks.length > 0 ? (
            runbooks.map((runbook, index) => (
              <Card
                key={`${runbook.title}-${index}`}
                className="cursor-pointer transition-colors hover:border-primary/30"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <CardTitle className="text-base">{runbook.title}</CardTitle>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {runbook.source}
                    </Badge>
                  </div>
                  {runbook.confidence !== undefined && (
                    <div className="mt-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-full bg-secondary">
                          <div 
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${Math.min(runbook.confidence * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {Math.round(runbook.confidence * 100)}% match
                        </span>
                      </div>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {runbook.answer && (
                    <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
                      {runbook.answer}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {runbook.tags.map((tag) => (
                      <Badge key={tag} variant="default" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Updated {runbook.lastUpdated}
                  </p>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-2 flex h-64 items-center justify-center rounded-lg border border-dashed border-border">
              <div className="text-center">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No runbooks found. Try a different search query.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search Hint */}
      {!searchQuery && runbooks.length > 0 && (
        <div className="rounded-lg border border-border bg-secondary/20 p-4">
          <p className="text-sm text-muted-foreground">
            💡 Try searching for: "database failover", "kubernetes troubleshooting", or "cache recovery"
          </p>
        </div>
      )}
    </div>
  );
}
