# Deployment Record - youyuanhui-frontend-prototype

## Project
- **Repo**: git@github.com:baixian-white/youyuanhui-frontend-prototype.git
- **Local path**: H:\H-CODE\youyuanhui-frontend-prototype
- **Remote path**: /opt/youyuanhui-frontend-prototype
- **Server**: 121.196.203.3

## Runtime Environment
- **OS**: Alibaba Cloud Linux 8
- **Deploy method**: Podman + Nginx static site
- **Service identifier**: youyuanhui-admin
- **Config file**: /opt/youyuanhui-frontend-prototype/nginx.conf

## Ports & URLs
- **Container port**: 8088 -> 80
- **Public URL**: http://121.196.203.3/youyuanhui/
- **Reverse proxy config**: /opt/student-growth-platform/frontend/nginx.conf

## Build And Deploy
1. Build with `VITE_BASE_PATH=/youyuanhui/` and `npm.cmd run admin:build`.
2. Archive `admin-vue3/dist` to `.code_deploy/release/youyuanhui-admin.tar.gz`.
3. Upload and extract to `/opt/youyuanhui-frontend-prototype/current`.
4. Restart the `youyuanhui-admin` container when deployment configuration changes.
5. Reload `sgp_frontend` Nginx after validating its configuration.

## Known Issues
| Date | Description | Resolution |
|------|-------------|------------|
| 2026-07-10 | ECS security group does not expose port 8088 publicly | Reuse public port 80 with the `/youyuanhui/` reverse-proxy path |
| 2026-07-10 | Existing Podman DNS cannot resolve `sgp_backend` while reloading Nginx | Existing `/api/` proxy uses the current backend container IP; recheck after backend container recreation |

## Deployment History
| Date | Commit | Deployer | Notes |
|------|--------|----------|-------|
| 2026-07-10 | f17d160 | Codex | Initial static prototype deployment at `/youyuanhui/` |
