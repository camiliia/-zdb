# 部署指南

## 1. 构建前端应用

```bash
npm run build
```

构建完成后，生成的静态文件将位于 `dist` 目录中。

## 2. 服务器配置

### 2.1 Nginx 配置示例

创建一个 Nginx 配置文件（例如：`survey.conf`）：

```nginx
server {
    listen 80;
    server_name 159.75.37.44;

    # 前端应用根目录
    root /path/to/dist;
    index index.html;

    # 处理单页应用路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API代理配置，解决跨域问题
    location /api {
        proxy_pass http://localhost:8082;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        # 重写URL，移除/api前缀
        rewrite ^/api(.*)$ $1 break;
    }

    # 静态资源缓存配置
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000";
    }
}
```

### 2.2 其他服务器配置

如果使用其他 Web 服务器（如 Apache、Caddy 等），请配置相应的代理规则：

- 将所有`/api`前缀的请求转发到`http://localhost:8082`
- 确保移除`/api`前缀后再转发请求
- 配置单页应用路由支持（将所有非文件请求转发到 index.html）

## 3. 启动服务

1. 启动后端服务（端口 8082）
2. 启动 Nginx 或其他 Web 服务器
3. 访问 `http://159.75.37.44` 即可使用应用

## 4. 跨域问题说明

应用中所有 API 请求都使用相对路径`/api`，通过服务器代理解决跨域问题：

- 开发环境：Vite 代理配置（已在 vite.config.js 中设置）
- 生产环境：服务器代理配置（如上述 Nginx 示例）

这样可以确保在不同环境下都能正常访问 API，避免 CORS 跨域错误。
