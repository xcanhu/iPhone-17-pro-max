# GitHub Actions 部署指南

## 📋 部署步骤

### 1️⃣ 准备工作

确保你有以下内容：
- ✅ GitHub 账号
- ✅ PushPlus 微信推送 Token
- ✅ Apple 官网 Cookie（可选，建议配置）

### 2️⃣ Fork 仓库

1. 点击右上角的 **Fork** 按钮
2. 将仓库复制到你的账号下

### 3️⃣ 配置 Secrets

在你 Fork 的仓库中：

1. 进入 **Settings** 标签
2. 左侧菜单选择 **Secrets and variables** → **Actions**
3. 点击 **New repository secret**
4. 添加以下两个 secrets：

#### Secret 1: `WECHAT_PUSH_KEY`（必需）

- **名称**：`WECHAT_PUSH_KEY`
- **值**：你的 PushPlus Token
- **获取方式**：
  1. 访问 https://www.pushplus.plus/
  2. 微信扫码登录
  3. 复制你的 Token
  4. 示例：`2faee45ef5464cfaaf8447b66363c6ef`

#### Secret 2: `APPLE_COOKIE`（可选但推荐）

- **名称**：`APPLE_COOKIE`
- **值**：从浏览器获取的 Apple Cookie
- **获取方式**：
  1. 打开 Chrome/Edge 浏览器
  2. 访问 https://www.apple.com/hk-zh/shop/buy-iphone/iphone-17-pro
  3. 按 `F12` 打开开发者工具
  4. 切换到 **Network** 标签
  5. 选择任意 iPhone 型号
  6. 在请求列表中找到 `fulfillment-messages` 请求
  7. 点击该请求，查看 **Headers** 标签
  8. 找到 **Request Headers** 中的 `cookie:` 字段
  9. 复制整个 cookie 值（从 `dssf=1` 开始到末尾）

**Cookie 示例**：
```
dssf=1; dssid2=xxx; as_sfa=xxx; geo=HK; s_cc=true; as_pcts=xxx; ...
```

### 4️⃣ 启用 Actions

1. 进入仓库的 **Actions** 标签
2. 如果看到提示，点击 **"I understand my workflows, go ahead and enable them"**
3. GitHub Actions 将自动开始运行

### 5️⃣ 手动测试（推荐）

首次配置后，建议手动运行一次测试：

1. 进入 **Actions** 标签
2. 点击左侧的 **iPhone Stock Checker**
3. 点击右上角的 **Run workflow** 按钮
4. 点击绿色的 **Run workflow** 确认
5. 等待几分钟，查看运行结果

## 📊 运行机制

### 触发时间
- GitHub Actions 每 **5 分钟**触发一次
- Cron 表达式：`*/5 * * * *`

### 执行流程
1. **Checkout 代码**：拉取最新代码
2. **Setup Node.js**：安装 Node.js 环境
3. **随机延迟**：等待 300-480 秒（5-8分钟）
4. **检查库存**：运行 `check_stock.js` 脚本
5. **发送通知**：如果有货，通过微信推送

### 为什么要随机延迟？
- ⏱️ 避免频繁请求 Apple API
- 🔒 降低被识别为机器人的风险
- 📊 分散请求时间，提高检查覆盖率
- 🎲 实际检查间隔：10-13 分钟

## 🔍 查看运行日志

1. 进入 **Actions** 标签
2. 点击任意一次运行记录
3. 展开各个步骤查看详细日志
4. 可以看到：
   - 随机延迟时间
   - 库存检查结果
   - 店铺状态信息
   - 是否发送推送

## ⚠️ 常见问题

### Q1: 为什么没有收到推送？
**可能原因**：
- ❌ `WECHAT_PUSH_KEY` 配置错误
- ❌ 所有店铺都无货（脚本只在有货时推送）
- ❌ PushPlus Token 过期

**解决方法**：
1. 检查 Secrets 配置是否正确
2. 查看 Actions 运行日志
3. 登录 PushPlus 查看推送记录

### Q2: 看到 404 错误
**原因**：Apple Cookie 过期

**解决方法**：
1. 重新获取 Cookie
2. 更新 `APPLE_COOKIE` Secret
3. 重新运行 workflow

### Q3: GitHub Actions 配额用完
**原因**：免费账号每月 2000 分钟限制

**解决方法**：
- 减少运行频率（改为每 10 分钟）
- 升级到 GitHub Pro
- 使用多个 GitHub 账号

### Q4: 如何修改检查频率？
编辑 `.github/workflows/check-stock.yml`：

```yaml
schedule:
  - cron: '*/5 * * * *'   # 每5分钟
  # 或
  - cron: '*/10 * * * *'  # 每10分钟
  # 或
  - cron: '*/15 * * * *'  # 每15分钟
```

## 📈 使用统计

每天大约：
- **触发次数**：288 次（每 5 分钟）
- **实际执行**：140-180 次（考虑随机延迟）
- **使用时长**：280-360 分钟/天

每月大约：
- **使用时长**：8400-10800 分钟
- **免费额度**：2000 分钟
- **建议**：调整为每 10-15 分钟检查一次

## 🎯 监控的产品

当前配置：
- **产品**：iPhone 17 Pro Max
- **容量**：512GB
- **颜色**：银色
- **型号**：MFYQ4ZA/A
- **地区**：香港

## 🔧 自定义配置

### 修改监控型号
编辑 `check_stock.js` 第 7 行：
```javascript
const url = 'https://www.apple.com/hk-zh/shop/fulfillment-messages?fae=true&pl=true&mts.0=regular&mts.1=compact&parts.0=YOUR_MODEL_NUMBER';
```

### 修改随机延迟范围
编辑 `.github/workflows/check-stock.yml` 第 25 行：
```bash
DELAY=$((300 + RANDOM % 181))  # 300-480秒
# 改为
DELAY=$((180 + RANDOM % 121))  # 180-300秒（3-5分钟）
```

## 📞 支持

如有问题，请提交 Issue 或查看：
- GitHub Actions 文档：https://docs.github.com/actions
- PushPlus 文档：https://www.pushplus.plus/doc/

## 🙏 致谢

感谢 GitHub Actions 和 PushPlus 提供的免费服务！
