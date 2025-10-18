# iPhone 17 Pro Max 库存监控

自动监控香港 Apple Store 的 iPhone 17 Pro Max 库存，有货时通过微信推送通知。

## 功能特点

- ✅ 自动查询香港所有 Apple Store 库存
- ✅ 有货时微信推送通知
- ✅ GitHub Actions 自动执行，无需本地运行
- ✅ 每 5-8 分钟自动检查一次

## 配置方法

### 1. Fork 本仓库

点击右上角 Fork 按钮，将仓库复制到你的账号下。

### 2. 配置 Secrets

在你的仓库中，进入 `Settings` → `Secrets and variables` → `Actions`，添加以下 Secrets：

#### APPLE_COOKIE
从浏览器获取 Apple 网站的 Cookie：

1. 访问 https://www.apple.com/hk-zh/shop/buy-iphone
2. 按 F12 打开开发者工具
3. 切换到 Network 标签
4. 选择一个 iPhone 型号
5. 找到 `fulfillment-messages` 请求
6. 复制 Request Headers 中的 `cookie` 值
7. 粘贴到 GitHub Secrets 的 `APPLE_COOKIE` 中

示例格式：
```
dssf=1; dssid2=xxx; as_sfa=xxx; geo=HK; ...
```

#### WECHAT_PUSH_KEY
从 PushPlus 获取推送 Token：

1. 访问 https://www.pushplus.plus/
2. 登录并获取你的 Token
3. 粘贴到 GitHub Secrets 的 `WECHAT_PUSH_KEY` 中

### 3. 启用 GitHub Actions

1. 进入仓库的 `Actions` 标签
2. 点击 "I understand my workflows, go ahead and enable them"
3. 工作流将自动开始运行

### 4. 手动触发

在 `Actions` 标签中，选择 `iPhone Stock Checker` 工作流，点击 `Run workflow` 可以手动触发检查。

## 查询的型号

当前查询：**iPhone 17 Pro Max 6.9" 512GB 银色** (SKU: MFYQ4ZA/A)

如需修改型号，编辑 `check_stock.js` 中的 SKU 代码。

## 运行频率

- GitHub Actions 每 5 分钟触发一次
- 每次运行前有 **300-480 秒（5-8分钟）的随机延迟**
- 实际检查间隔约为 10-13 分钟
- 这样设计是为了：
  - ⏱️ 避免频繁请求 Apple API
  - 🔒 降低被识别为自动化脚本的风险
  - 📊 分散请求时间，提高检查覆盖率

## 本地运行

```bash
# 设置环境变量
export APPLE_COOKIE="你的Cookie"
export WECHAT_PUSH_KEY="你的PushPlus Token"

# 运行脚本
node check_stock.js
```

## 注意事项

⚠️ **Cookie 有效期**：Apple Cookie 通常在几小时到几天后过期，需要定期更新。

⚠️ **GitHub Actions 限制**：
- 免费账户每月有 2000 分钟的额度
- 每个工作流最多运行 6 小时

## 故障排除

### Cookie 过期
如果看到 404 错误或无法获取数据，说明 Cookie 已过期，需要重新获取并更新 Secret。

### 推送失败
检查 WECHAT_PUSH_KEY 是否正确配置。

## 隐私说明

- Cookie 存储在 GitHub Secrets 中，加密保存
- 不会公开你的个人信息
- 仅用于查询库存

## 许可证

MIT License
