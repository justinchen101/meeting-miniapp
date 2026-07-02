// 简单的云函数调用封装
module.exports = {
  call: async (name, data) => {
    try {
      const res = await wx.cloud.callFunction({ name, data });
      return res;
    } catch (err) {
      console.error('cloud call error', name, err);
      throw err;
    }
  }
};
