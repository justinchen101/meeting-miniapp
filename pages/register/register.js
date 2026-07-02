Page({
  data:{ ticketTypes:['普通','VIP'], index:0 },
  onLoad(options) { this.eventId = options.eventId; },
  onTicketChange(e) { this.setData({ index: e.detail.value }); },
  async onSubmit(e) {
    const vals = e.detail.value;
    wx.showLoading({ title:'提交中' });
    const res = await wx.cloud.callFunction({ name:'register', data:{ eventId: this.eventId, name: vals.name, mobile: vals.mobile, company: vals.company, ticketType: this.data.ticketTypes[this.data.index] } });
    wx.hideLoading();
    if (res.result && res.result.success) {
      wx.showToast({ title:'报名成功' });
      const gen = await wx.cloud.callFunction({ name:'genWxacode', data:{ attendeeId: res.result.id } }).catch(()=>null);
      setTimeout(()=>{ wx.navigateBack(); }, 800);
    } else {
      wx.showModal({ title:'错误', content: res.result.errMsg || '报名失败' });
    }
  }
});
