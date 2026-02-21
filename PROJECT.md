# RunBook Co-Pilot

## Overview
**AI DevOps On-Call Assistant** - A RAG-powered platform that helps DevOps teams quickly find and execute runbooks during incidents, track incident timelines, and generate postmortem reports.

## Project Details
- **Owner**: 1337IT Solutions (1337ITS)
- **Status**: Production (v1.0)
- **Launch Date**: 2026-02-21
- **Live URL**: https://runbook-copilot-six.vercel.app

## Tech Stack
- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express
- **Vector Database**: Qdrant
- **Authentication**: Auth0 + NextAuth.js
- **Hosting**: Vercel (frontend), Railway (APIs)
- **Database**: PostgreSQL (Railway)

## Key Features
1. **RAG-Powered Runbook Search**
   - AI-powered semantic search through DevOps runbooks
   - Vector embeddings for intelligent query matching
   - Context-aware results based on incident type

2. **Incident Timeline Management**
   - Real-time incident tracking
   - Timeline visualization
   - Team collaboration features

3. **Postmortem Generation**
   - Automated report generation
   - Template-based structure
   - Action item tracking

4. **User Management**
   - Waitlist system for controlled access
   - Role-based permissions
   - Auth0 authentication integration

## Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   Next.js       │────│   Railway       │────│   Qdrant        │
│   Frontend      │    │   APIs          │    │   Vector DB     │
│   (Vercel)      │    │   (Node.js)     │    │                 │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   Auth0         │    │   PostgreSQL    │    │   Runbook       │
│   Authentication│    │   (Railway)     │    │   Documents     │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Development History
- **Initial Development**: February 2026
- **Production Deployment**: February 21, 2026
- **Key Milestone**: WS-7 (Deployment) completed on 2026-02-21

## Deployment Status
- ✅ Frontend: Deployed to Vercel
- ✅ Backend APIs: Deployed to Railway
- ✅ Database: PostgreSQL on Railway
- ✅ Vector Database: Qdrant configured and connected
- ✅ Authentication: Auth0 + NextAuth configured
- ✅ Environment: Production variables set in Vercel

## Related Tasks
- **TASK-023**: RunBook Co-Pilot - API Deployment & Qdrant Integration (Completed 2026-02-21)

## Future Roadmap
- **v1.1**: Enhanced analytics and reporting
- **v1.2**: Team collaboration features
- **v1.3**: Integration with popular incident management tools
- **v2.0**: AI-powered incident response automation

## Contact
- **Project Owner**: 1337IT Solutions
- **Technical Lead**: Blake
- **Last Updated**: 2026-02-21