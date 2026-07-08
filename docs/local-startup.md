# 本地启动文档

本文档记录当前仓库 `H:\H-CODE\游园荟` 的本地启动方式。当前方案是混合启动：

- MySQL：Docker 容器，宿主机端口 `13306`
- Redis：Docker 容器，宿主机端口 `16379`
- 后端：本机 JDK 17 运行 `yudao-server.jar`，端口 `48080`
- 管理后台：本机 Node/Vite 运行 `yudao-ui-admin-vue3`，端口 `80`

## 1. 工作目录

后续命令默认在仓库根目录执行：

```powershell
Set-Location 'H:\H-CODE\游园荟'
```

## 2. 启动 MySQL 和 Redis

如果容器已经存在，直接启动：

```powershell
docker start yudao-mysql-local-13306
docker start yudao-redis-local-16379
```

如果容器不存在，首次创建：

```powershell
docker run --name yudao-mysql-local-13306 -e MYSQL_ROOT_PASSWORD=123456 -e MYSQL_DATABASE=ruoyi-vue-pro -p 13306:3306 -d mysql:8 --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
docker run --name yudao-redis-local-16379 -p 16379:6379 -d redis:6-alpine
```

首次创建 MySQL 后，等待 20-60 秒，再导入基础数据：

```powershell
cmd /c "docker exec -i yudao-mysql-local-13306 mysql -uroot -p123456 --default-character-set=utf8mb4 ruoyi-vue-pro < server\sql\mysql\ruoyi-vue-pro.sql"
```

一般本地 `local` 配置不需要单独导入 Quartz。如果后续启用了 Quartz，再导入：

```powershell
cmd /c "docker exec -i yudao-mysql-local-13306 mysql -uroot -p123456 --default-character-set=utf8mb4 ruoyi-vue-pro < server\sql\mysql\quartz.sql"
```

## 3. 构建后端

代码没有变化时，可以跳过本步，直接运行已有的 `server\yudao-server\target\yudao-server.jar`。

代码变化后重新打包：

```powershell
.\server\mvn-jdk17.cmd -pl yudao-server -am -DskipTests package
```

`server\mvn-jdk17.cmd` 会使用项目本机 JDK 17，不会改全局 Java。

## 4. 启动后端

新开一个 PowerShell 窗口，在仓库根目录执行：

```powershell
& 'C:\Users\Windows11\.jdks\jdk-17-temurin\bin\java.exe' -jar .\server\yudao-server\target\yudao-server.jar `
  "--spring.datasource.dynamic.datasource.master.url=jdbc:mysql://127.0.0.1:13306/ruoyi-vue-pro?useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true&nullCatalogMeansCurrent=true&rewriteBatchedStatements=true" `
  --spring.datasource.dynamic.datasource.master.username=root `
  --spring.datasource.dynamic.datasource.master.password=123456 `
  "--spring.datasource.dynamic.datasource.slave.url=jdbc:mysql://127.0.0.1:13306/ruoyi-vue-pro?useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true&nullCatalogMeansCurrent=true&rewriteBatchedStatements=true" `
  --spring.datasource.dynamic.datasource.slave.username=root `
  --spring.datasource.dynamic.datasource.slave.password=123456 `
  --spring.data.redis.port=16379 `
  --yudao.api-encrypt.enable=false
```

说明：

- 后端默认配置指向 MySQL `3306` 和 Redis `6379`，本机为了避免冲突改用 Docker 的 `13306` 和 `16379`，所以启动时用命令行覆盖。
- `--yudao.api-encrypt.enable=false` 是因为当前本地配置没有填写 API 加密密钥，本地开发先关闭加密。
- 后端看到 `Tomcat started on port 48080` 和 `Started YudaoServerApplication` 即启动成功。

## 5. 启动管理后台

新开一个 PowerShell 窗口：

```powershell
Set-Location 'H:\H-CODE\游园荟\server\yudao-ui\yudao-ui-admin-vue3'
pnpm install
pnpm dev
```

如果本机没有 `pnpm`，可以临时使用：

```powershell
npm.cmd install
npm.cmd run dev
```

后台前端配置来自：

- `server\yudao-ui\yudao-ui-admin-vue3\.env`
- `server\yudao-ui\yudao-ui-admin-vue3\.env.local`

当前关键配置：

- 前端端口：`80`
- 后端地址：`http://localhost:48080`
- API 前缀：`/admin-api`
- 本地验证码：关闭

访问地址：

```text
http://localhost:80/
```

## 6. 登录账号

```text
租户：芋道源码
用户名：admin
密码：admin123
```

如果页面没有显示租户输入框，只填用户名和密码。

## 7. 启动检查

```powershell
docker ps --filter "name=yudao-" --format "table {{.Names}}\t{{.Ports}}\t{{.Status}}"
Test-NetConnection 127.0.0.1 -Port 13306
Test-NetConnection 127.0.0.1 -Port 16379
Test-NetConnection 127.0.0.1 -Port 48080
Test-NetConnection 127.0.0.1 -Port 80
```

也可以检查租户接口：

```powershell
Invoke-WebRequest 'http://localhost:48080/admin-api/system/tenant/get-id-by-name?name=%E8%8A%8B%E9%81%93%E6%BA%90%E7%A0%81' -UseBasicParsing
```

## 8. 停止服务

停止后端和前端时，优先在对应 PowerShell 窗口按 `Ctrl + C`。

如果窗口找不到，可以按端口查 PID 后停止：

```powershell
netstat -ano | findstr ":48080"
netstat -ano | findstr ":80"
Stop-Process -Id <PID> -Force
```

停止 Docker 依赖：

```powershell
docker stop yudao-mysql-local-13306 yudao-redis-local-16379
```

## 9. 常见问题

### 登录一直转圈

优先检查：

```powershell
Test-NetConnection 127.0.0.1 -Port 48080
Test-NetConnection 127.0.0.1 -Port 80
```

如果 `48080` 不通，后端没有启动成功。看后端窗口日志。

如果使用 `localhost` 检查时看到 `TCP connect to (::1 : 80) failed`，但最后 `TcpTestSucceeded : True`，说明 IPv4 已经连通，可以忽略这个 IPv6 回环警告。

### 后端连不上数据库

确认 Docker MySQL 在跑，并且后端启动命令里使用的是 `13306`：

```powershell
docker ps --filter "name=yudao-mysql-local-13306"
```

### 后端连不上 Redis

确认 Docker Redis 在跑，并且后端启动命令里有 `--spring.data.redis.port=16379`：

```powershell
docker ps --filter "name=yudao-redis-local-16379"
```

### 前端端口 80 被占用

查占用进程：

```powershell
netstat -ano | findstr ":80"
```

如果不想停占用进程，可以临时修改 `server\yudao-ui\yudao-ui-admin-vue3\.env` 里的 `VITE_PORT`，例如改成 `8080`。
