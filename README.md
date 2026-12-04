# OPC 登录页

一个无需构建工具的响应式登录页面，包含输入校验、密码显隐、记住账号和登录状态反馈。

## 本地预览

```bash
python3 -m http.server 8000
```

浏览器访问 `http://localhost:8000`。

## 文件结构

- `index.html`：页面结构与内容
- `styles.css`：响应式布局和视觉样式
- `app.js`：表单交互与登录接口调用
- `favicon.svg`：站点图标

## 接入登录接口

在 `app.js` 顶部设置认证接口地址：

```js
const AUTH_ENDPOINT = "/api/login";
```

接口需接收 `POST` JSON 数据：

```json
{
  "email": "name@company.com",
  "password": "password",
  "remember": true
}
```

登录成功后可返回 `redirectUrl` 跳转到工作空间；失败时可返回 `message` 展示错误信息。
