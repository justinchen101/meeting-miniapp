App({
  onLaunch() {
    wx.cloud.init({
      env: 'YOUR_CLOUD_ENV_ID', // <-- 请替换为你的 envId
      traceUser: true
    });
  }
});
