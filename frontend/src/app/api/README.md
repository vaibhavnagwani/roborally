# API Routes - DEPRECATED

These API routes are no longer used since the frontend now connects directly to the backend.

The frontend services now use `NEXT_PUBLIC_API_BASE` to connect directly to:
- Development: `http://localhost:8080`
- Production: `http://se2-e.compute.dtu.dk:8080`
- Staging: `http://se2-e.compute.dtu.dk:8081`

These routes are kept for reference but should not be used in production.

To completely remove them, delete the entire `frontend/src/app/api/` directory.