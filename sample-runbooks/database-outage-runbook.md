# Database Outage Runbook

## Severity Levels
- SEV1: Database completely unavailable, all services impacted
- SEV2: Database performance degraded, partial service impact
- SEV3: Database experiencing intermittent issues, minimal impact

## Immediate Actions

### Step 1: Verify Outage Scope
1. Check database dashboard for CPU, memory, connection count
2. Verify replication status across all replicas
3. Check application error logs for database connection errors
4. Confirm impact across services (use service dashboard)

### Step 2: Isolate Problem
1. Check for recent deployments or configuration changes
2. Verify database disk space and I/O metrics
3. Check for network connectivity issues between app and DB
4. Review database error logs for specific error codes

### Step 3: Remediation Steps

#### For Connection Pool Exhaustion
1. Increase connection pool size temporarily
2. Kill idle connections older than 5 minutes
3. Restart connection pool service
4. Check for connection leaks in application code

#### For Disk Space Issues
1. Identify largest tables/indexes
2. Archive old data to cold storage
3. Increase disk size if available
4. Clean up temporary files

#### For Replication Lag
1. Check replica status and lag time
2. Temporarily redirect read traffic to primary
3. Restart lagging replicas
4. Investigate heavy write queries

## Recovery Procedures

### Database Restart Process
1. Notify all teams of planned restart
2. Drain traffic from affected database node
3. Take backup before restart if possible
4. Perform graceful restart with proper flags
5. Verify connectivity after restart
6. Gradually restore traffic

### Failover to Replica
1. Verify replica data is consistent
2. Update DNS/load balancer to point to replica
3. Update application connection strings
4. Monitor application health during failover

## Post-Outage Tasks
1. Document timeline and root cause
2. Create follow-up tickets for permanent fixes
3. Update this runbook with lessons learned
4. Schedule database health review

## Monitoring Alerts
- Database connections > 90% of max for 5 minutes
- Replication lag > 30 seconds
- Disk usage > 85%
- CPU utilization > 80% for 10 minutes
