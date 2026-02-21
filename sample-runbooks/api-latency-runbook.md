# API Latency Spike Runbook

## Symptoms
- API response times > 200ms (p95)
- Increased error rates (5xx responses)
- Client-side timeout errors
- Queue build-up in message brokers

## Investigation Steps

### 1. Check Infrastructure
1. Review CPU, memory, and network metrics for all API instances
2. Check database query performance and connection counts
3. Verify cache hit rates and Redis latency
4. Review CDN and load balancer metrics

### 2. Analyze Recent Changes
1. Check deployment timeline for last 2 hours
2. Review configuration changes
3. Check feature flag toggles
4. Verify third-party API status (payment processors, etc.)

### 3. Application Performance
1. Review application logs for slow endpoints
2. Check for memory leaks or thread pool exhaustion
3. Review garbage collection metrics
4. Check for blocking operations or synchronous calls

## Mitigation Steps

### Immediate Actions
1. **Scale Up**: Increase instance count by 50%
2. **Traffic Shaping**: Implement rate limiting or throttling
3. **Degraded Mode**: Disable non-essential features
4. **Circuit Breakers**: Temporarily disable calls to slow dependencies

### Database Issues
1. Add missing indexes on frequently queried columns
2. Kill long-running queries (> 30 seconds)
3. Temporarily increase connection limits
4. Enable query caching where applicable

### Cache Issues
1. Warm cache with critical data
2. Increase cache TTL for read-heavy endpoints
3. Implement cache fallback strategies
4. Verify cache cluster health and replication

## Communication Plan
- SEV1: Notify all engineers, escalate to engineering leadership
- SEV2: Notify on-call engineer and team lead
- SEV3: Log issue for follow-up during business hours

## Prevention
- Implement automatic scaling policies
- Add circuit breakers for all external dependencies
- Regular performance testing and load testing
- Monitoring dashboards with SLO tracking
