# RunBook Co-Pilot - Operations Runbook

## Overview

This runbook contains operational procedures for maintaining and operating the RunBook Co-Pilot production system. It covers deployment, monitoring, troubleshooting, and emergency procedures.

## System Architecture Summary

### Production Components
1. **Frontend**: Next.js app on Vercel (https://runbook-copilot-six.vercel.app)
2. **Query Engine API**: Node.js/Express on Railway (https://respectful-adaptation-production.up.railway.app)
3. **Incident Timeline API**: Node.js/Express on Railway (https://pleasant-healing-production-889f.up.railway.app)
4. **Vector Database**: Qdrant Cloud (AWS sa-east-1)
5. **Authentication**: Auth0 + NextAuth.js

### Data Flow
```
Users → Vercel Frontend → Railway APIs → Qdrant/OpenAI → Responses
```

## Deployment Procedures

### Standard Deployment Process

#### Frontend (Vercel)
1. **Trigger**: Push to `main` branch auto-deploys
2. **Manual Deploy**:
   ```bash
   # From local machine
   cd projects/runbook-copilot/app
   git push origin main
   ```
3. **Monitor**: Check Vercel dashboard for deployment status
4. **Verify**: Visit https://runbook-copilot-six.vercel.app after deployment

#### Backend APIs (Railway)
1. **Query Engine**:
   ```bash
   cd projects/runbook-copilot/query-engine
   git push origin main
   # Railway auto-deploys from connected repo
   ```
2. **Incident Timeline**:
   ```bash
   cd projects/runbook-copilot/incident-timeline
   git push origin main
   ```
3. **Monitor**: Check Railway dashboard for each service
4. **Verify**: Test health endpoints

### Environment Variables Management

#### Adding/Updating Variables
1. **Vercel (Frontend)**:
   - Dashboard → Project → Settings → Environment Variables
   - Add/update variables
   - Redeploy required for changes to take effect

2. **Railway (Backend)**:
   - Dashboard → Service → Variables
   - Add/update variables
   - Service automatically restarts

3. **Sensitive Variables**:
   - Store in password manager (1Password/LastPass)
   - Rotate quarterly or after security incidents
   - Never commit to version control

#### Variable Audit Checklist
- [ ] All required variables present
- [ ] No unused variables
- [ ] Sensitive variables encrypted/masked
- [ ] Development vs production separation
- [ ] Backup of all variables stored securely

### Rollback Procedures

#### Frontend Rollback (Vercel)
1. **Access**: Vercel dashboard → Project → Deployments
2. **Identify**: Find previous working deployment
3. **Revert**: Click "..." → "Revert to"
4. **Verify**: Test application functionality

#### Backend Rollback (Railway)
1. **Access**: Railway dashboard → Service → Deployments
2. **Identify**: Find previous working deployment
3. **Revert**: Click "Redeploy" on specific deployment
4. **Verify**: Test API endpoints

#### Database Rollback (Qdrant)
1. **Check**: Verify if snapshots are enabled
2. **Restore**: Use Qdrant Cloud console or API
3. **Alternative**: Re-ingest from source runbooks
4. **Verify**: Test search functionality

## Monitoring and Alerting

### Health Checks

#### Automated Health Monitoring
```bash
# Query Engine Health
curl -s https://respectful-adaptation-production.up.railway.app/health

# Timeline API Health
curl -s https://pleasant-healing-production-889f.up.railway.app/health

# Frontend Health (basic)
curl -s https://runbook-copilot-six.vercel.app | grep -q "RunBook" && echo "OK"
```

#### Monitoring Schedule
- **Every 5 minutes**: Automated health checks
- **Daily**: Manual verification of all components
- **Weekly**: Performance review and log analysis

### Key Metrics to Monitor

#### Application Metrics
- **Response Time**: < 2 seconds for API calls
- **Error Rate**: < 1% of requests
- **Uptime**: > 99.5% availability
- **Active Users**: Track usage patterns

#### Infrastructure Metrics
- **CPU/Memory**: < 80% utilization
- **Database**: Qdrant response time < 500ms
- **Network**: Latency < 100ms between services
- **Cost**: Monitor API usage and hosting costs

#### Business Metrics
- **Search Queries**: Volume and success rate
- **User Engagement**: Time on site, features used
- **Conversion**: Sign-ups, active teams
- **Feedback**: User satisfaction scores

### Alert Configuration

#### Critical Alerts (PagerDuty/Immediate)
- Service downtime > 5 minutes
- Authentication failures
- Database connection failures
- Security incidents

#### Warning Alerts (Email/Slack)
- Response time > 3 seconds
- Error rate > 5%
- Resource utilization > 85%
- Cost anomalies

#### Informational Alerts (Dashboard)
- Deployment completions
- User milestone achievements
- Scheduled maintenance
- Performance trends

## Maintenance Procedures

### Regular Maintenance Tasks

#### Daily
- [ ] Check health endpoints
- [ ] Review error logs
- [ ] Monitor cost usage
- [ ] Verify backups (if applicable)

#### Weekly
- [ ] Security scan results
- [ ] Performance metrics review
- [ ] Dependency updates check
- [ ] User feedback review

#### Monthly
- [ ] Full system audit
- [ ] Security key rotation
- [ ] Cost optimization review
- [ ] Capacity planning

#### Quarterly
- [ ] Penetration testing
- [ ] Disaster recovery test
- [ ] Compliance review
- [ ] Architecture review

### Database Maintenance

#### Qdrant Maintenance
1. **Collection Optimization**:
   ```bash
   # Check collection status
   curl -H "api-key: $QDRANT_API_KEY" "$QDRANT_URL/collections/runbook_copilot"
   ```
2. **Snapshot Management**: Configure automatic snapshots
3. **Index Optimization**: Monitor and optimize vector indexes
4. **Cleanup**: Remove outdated or duplicate vectors

#### Runbook Updates
1. **Add New Runbooks**:
   ```bash
   cd projects/runbook-copilot/ingestion
   node dist/ingest.js local ../sample-runbooks
   ```
2. **Update Existing Runbooks**: Edit markdown files and re-ingest
3. **Quality Check**: Verify ingested content matches source
4. **Versioning**: Maintain change history for runbooks

### Dependency Updates

#### Update Process
1. **Check for Updates**:
   ```bash
   npm outdated
   ```
2. **Test Updates Locally**:
   ```bash
   npm update
   npm test
   ```
3. **Update Lock Files**:
   ```bash
   npm install
   ```
4. **Deploy to Staging**: Test thoroughly
5. **Deploy to Production**: Monitor closely

#### Security Update Priority
1. **Critical**: Patch immediately
2. **High**: Patch within 24 hours
3. **Medium**: Patch within 7 days
4. **Low**: Schedule with regular updates

## Troubleshooting Guide

### Common Issues and Solutions

#### Issue 1: "I don't have enough information" Responses
**Symptoms**: Query Engine returns generic answers
**Diagnosis**:
```bash
# Check Qdrant collection
curl -H "api-key: $QDRANT_API_KEY" "$QDRANT_URL/collections/runbook_copilot"
```
**Solutions**:
1. Re-ingest runbooks
2. Check embedding model compatibility
3. Verify OpenAI API key validity
4. Check Qdrant connection

#### Issue 2: Frontend API Connection Errors
**Symptoms**: "Failed to fetch" in browser console
**Diagnosis**:
```bash
# Test API endpoints
curl https://respectful-adaptation-production.up.railway.app/health
curl https://pleasant-healing-production-889f.up.railway.app/health
```
**Solutions**:
1. Check environment variables
2. Verify CORS configuration
3. Check network connectivity
4. Review API service logs

#### Issue 3: Authentication Failures
**Symptoms**: Redirect loops or "Invalid callback"
**Diagnosis**: Check Auth0 logs and NextAuth configuration
**Solutions**:
1. Verify callback URLs in Auth0
2. Check NEXTAUTH_URL environment variable
3. Clear browser cookies
4. Check token validation

#### Issue 4: Performance Degradation
**Symptoms**: Slow response times
**Diagnosis**: Monitor metrics and logs
**Solutions**:
1. Check resource utilization
2. Review query patterns
3. Optimize database queries
4. Scale resources if needed

### Diagnostic Commands

#### System Health Check
```bash
#!/bin/bash
# Complete health check script
echo "=== RunBook Co-Pilot Health Check ==="
echo "Frontend: $(curl -s -o /dev/null -w "%{http_code}" https://runbook-copilot-six.vercel.app)"
echo "Query Engine: $(curl -s https://respectful-adaptation-production.up.railway.app/health | jq -r '.status')"
echo "Timeline API: $(curl -s https://pleasant-healing-production-889f.up.railway.app/health | jq -r '.status')"
echo "Qdrant: $(curl -s -H "api-key: $QDRANT_API_KEY" "$QDRANT_URL/collections/runbook_copilot" | jq -r '.result.status')"
```

#### Log Investigation
```bash
# Vercel logs (via dashboard)
# Railway logs (via dashboard or CLI)
railway logs -s query-engine
railway logs -s incident-timeline

# Local debugging
cd app && npm run dev 2>&1 | tail -100
cd query-engine && npm run dev 2>&1 | tail -100
```

### Performance Troubleshooting

#### Slow Search Queries
1. **Check Qdrant Performance**:
   ```bash
   curl -H "api-key: $QDRANT_API_KEY" "$QDRANT_URL/collections/runbook_copilot"
   ```
2. **Check OpenAI API Latency**:
   ```bash
   time curl -X POST https://api.openai.com/v1/embeddings ...
   ```
3. **Review Query Patterns**: Identify complex queries
4. **Implement Caching**: Cache frequent queries

#### High Resource Usage
1. **Identify Resource Bottleneck**:
   - CPU: Check processing-intensive operations
   - Memory: Check for memory leaks
   - Network: Check data transfer volumes
2. **Optimize**:
   - Implement pagination
   - Add query limits
   - Optimize embeddings
   - Cache results

## Emergency Procedures

### Service Outage Response

#### Step 1: Assess Situation
1. **Identify Scope**: Which services are affected?
2. **Check Health Endpoints**: All services
3. **Review Logs**: Recent errors and warnings
4. **Check Monitoring**: Alert history

#### Step 2: Communicate
1. **Internal**: Notify team via Slack/email
2. **External**: Update status page if available
3. **Users**: Prepare communication if prolonged

#### Step 3: Restore Service
1. **Quick Fix**: Restart services, check configs
2. **Rollback**: Revert recent changes
3. **Workaround**: Implement temporary solution
4. **Permanent Fix**: Identify and fix root cause

#### Step 4: Post-Mortem
1. **Document**: Timeline, cause, resolution
2. **Analyze**: Root cause analysis
3. **Improve**: Prevent recurrence
4. **Share**: Lessons learned with team

### Security Incident Response

#### Step 1: Contain
1. **Isolate**: Affected systems
2. **Revoke**: Compromised credentials
3. **Preserve**: Evidence for investigation
4. **Assess**: Scope of compromise

#### Step 2: Investigate
1. **Logs**: Review access and error logs
2. **Changes**: Recent code/config changes
3. **Access**: Review user and system access
4. **Impact**: Determine data/system impact

#### Step 3: Remediate
1. **Patch**: Security vulnerabilities
2. **Rotate**: All credentials and keys
3. **Clean**: Remove malicious code/data
4. **Harden**: Security configuration

#### Step 4: Recover
1. **Verify**: Systems are clean
2. **Restore**: From clean backups
3. **Monitor**: For recurring issues
4. **Report**: To stakeholders and authorities if required

### Data Loss Recovery

#### Qdrant Data Recovery
1. **Check Snapshots**: Available backups
2. **Restore Process**:
   ```bash
   # Use Qdrant Cloud console or API
   # Restore from latest snapshot
   ```
3. **Alternative**: Re-ingest from source runbooks
4. **Verify**: Data integrity after recovery

#### Application Data Recovery
1. **Configuration**: Environment variables backup
2. **User Data**: If applicable, restore from backups
3. **Logs**: Preserve for analysis
4. **Validate**: Full system functionality

## Backup and Recovery

### Backup Strategy

#### What to Backup
1. **Qdrant Data**: Regular snapshots
2. **Source Runbooks**: Git repository
3. **Configuration**: Environment variables
4. **Application Code**: Git repository
5. **User Data**: If applicable, database backups

#### Backup Schedule
- **Qdrant**: Daily snapshots, retain 7 days
- **Configuration**: On change, retain 30 versions
- **Code**: Continuous via Git
- **User Data**: If applicable, hourly/daily

#### Backup Verification
- **Weekly**: Test restore procedure
- **Monthly**: Full recovery test
- **Quarterly**: Disaster recovery drill
- **Annually**: Comprehensive backup audit

### Recovery Procedures

#### Full System Recovery
1. **Infrastructure**: Provision new resources
2. **Code**: Deploy from Git
3. **Configuration**: Restore environment variables
4. **Data**: Restore Qdrant from snapshot
5. **Validation**: Complete system testing

#### Partial Recovery
1. **Identify**: Affected components only
2. **Isolate**: Prevent spread of issues
3. **Restore**: Specific components
4. **Integrate**: With existing system
5. **Verify**: Full functionality

## Capacity Planning

### Current Capacity
- **Frontend**: Vercel Hobby plan (suitable for current load)
- **Backend**: Railway Starter plans
- **Database**: Qdrant Cloud free tier
- **LLM**: OpenAI pay-as-you-go

### Scaling Triggers
- **Users**: > 100 active daily users
- **Queries**: > 1000 searches per day
- **Data**: > 100 runbooks
- **Performance**: Response time > 3 seconds

### Scaling Options
1. **Vertical Scaling**: Upgrade plan tiers
2. **Horizontal Scaling**: Add more instances
3. **Caching**: Implement Redis/memcached
4. **CDN**: For static assets
5. **Database**: Upgrade Qdrant plan

## Cost Management

### Current Cost Structure
1. **Vercel**: Hobby plan (free)
2. **Railway**: ~$5-10/month per service
3. **Qdrant**: Free tier
4. **OpenAI**: Pay-per-use (~$0.01/query)
5. **Auth0**: Free tier (up to 7000 users)

### Cost Optimization
1. **Monitor Usage**: Regular cost reviews
2. **Optimize Queries**: Reduce token usage
3. **Cache Results**: Reduce API calls
4. **Clean Resources**: Remove unused services
5. **Reserved Instances**: If applicable for savings

### Budget Alerts
- **Warning**: 75% of monthly budget
- **Critical**: 90% of monthly budget
- **Overage**: Immediate notification

## Compliance and Security

### Security Practices
1. **Authentication**: Auth0 with MFA support
2. **Authorization**: Role-based access control
3. **Data Encryption**: TLS everywhere
4. **Secrets Management**: Environment variables
5. **Logging**: Audit trails for all actions

### Compliance Requirements
1. **GDPR**: User data protection
2. **SOC 2**: If handling customer data
3. **HIPAA**: If handling healthcare data
4. **Industry Standards**: Follow best practices

### Security Reviews
- **Monthly**: Vulnerability scans
- **Quarterly**: Penetration testing
- **Annually**: Full security audit
- **On Change**: Security impact assessment

## Communication Plan

### Status Communication
- **Normal**: No communication needed
- **Degraded**: Email to team, Slack update
- **Outage**: Email to all users, status page
- **Recovery**: Update when service restored

### Stakeholder Communication
- **Team**: Slack/email for all incidents
- **Users**: Email for major outages
- **Management**: Executive summary for significant issues
- **Partners**: As per agreement terms

### Status Page
- **Location**: To be implemented
- **Updates**: During incidents
- **History**: Past incidents and resolutions
- **Subscribe**: Email notifications

## Emergency Contacts

### Primary Contacts
- **Technical Lead**: [Name] - [Phone] - [Email]
- **Infrastructure**: [Name] - [Phone] - [Email]
- **Security**: [Name] - [Phone] - [Email]

### Secondary Contacts
- **Backup Technical**: [Name] - [Phone] - [Email]
- **Management**: [Name] - [Phone] - [Email]
- **Vendor Support**: Links and contact info

### Vendor Support
- **Vercel**: https://vercel.com/support
- **Railway**: https://railway.app/contact
- **Qdrant**: https://qdrant.tech/contact
- **Auth0**: https://auth0.com/help
- **OpenAI**: https://help.openai.com

## Change Log

### Version History
- **v1.0 (2026-02-21)**: Initial production release
- **Future**: Track major releases here

### Document Updates
- **Last