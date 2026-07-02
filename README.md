# Meeting Mini Program (微信小程序) - 完整版示例工程

包含：活动管理、参会报名、二维码/小程序码生成、管理员签到（扫码/手动）、报名导出（CSV）、管理员权限校验、示例前端页面与部署说明。

部署要点：
- 在微信小程序后台开通云开发并获取 envId，填写到 app.js 的 YOUR_CLOUD_ENV_ID
- 在云数据库创建集合：events, attendees, admins, checkins（可由 initSample 云函数自动插入样例数据）
- 在 admins 集合中写入管理员 openid（或运行 cloudfunctions/initSample）

参考文档见 repo 中的 cloudfunctions 与 pages 文件。
