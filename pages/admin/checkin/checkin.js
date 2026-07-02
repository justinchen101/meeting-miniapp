Page({
  data:{ query:'' },
  onInput(e){ this.setData({ query: e.detail.value }) },
  scanCode() {
    const that = this;
    wx.scanCode({
      success: async (res) => {
        const url = res.path || res.result || '';
        const params = {};
        const q = url.split('?')[1] || '';
        q.split('&').forEach(p=>{ const kv = p.split('='); if(kv[0]) params[kv[0]] = kv[1]; });
        const callData = {};
        if (params.attendeeId) callData.attendeeId = params.attendeeId;
        else if (params.token && params.eventId) { callData.eventId = params.eventId; callData.qrToken = params.token; }
        else {
          if (res.result && res.result.indexOf('aid=')>=0) { const m = res.result.match(/aid=([^&]+)/); if (m) callData.attendeeId = m[1]; }
        }
        if (!callData.attendeeId && !(callData.eventId && callData.qrToken)) { wx.showModal({ title:'无法识别', content:'二维码格式不支持' }); return; }
        wx.showLoading({ title:'签到中' });
        const r = await wx.cloud.callFunction({ name:'checkin', data: callData });
        wx.hideLoading();
        if (r.result && r.result.success) { wx.showToast({ title:`签到成功：${r.result.name}` }); }
        else { wx.showModal({ title:'签到失败', content: r.result.errMsg || '失败' }); }
      }
    });
  },
  async searchAndCheckin() {
    const q = this.data.query.trim();
    if (!q) { wx.showToast({ title:'请输入关键字' }); return; }
    wx.showLoading({ title:'检索中' });
    const db = wx.cloud.database();
    const res = await db.collection('attendees').where(db.command.or([{ mobile: q }, { name: q }])).limit(20).get();
    wx.hideLoading();
    if (res.data && res.data.length===1) {
      const aid = res.data[0]._id;
      const r = await wx.cloud.callFunction({ name:'checkin', data:{ attendeeId: aid, method:'manual' } });
      if (r.result && r.result.success) wx.showToast({ title:'签到成功' }); else wx.showModal({ title:'失败', content: r.result.errMsg || '签到失败' });
    } else if (res.data && res.data.length>1) {
      wx.navigateTo({ url:`/pages/admin/attendees/attendees?eventId=${this.eventId}&q=${q}` });
    } else { wx.showModal({ title:'未找到', content:'无匹配报名信息' }); }
  }
});
