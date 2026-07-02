Page({
  onLoad(options) { this.eventId = options.eventId; },
  openCheckin() { wx.navigateTo({ url:`/pages/admin/checkin/checkin?eventId=${this.eventId}` }); },
  openAttendees() { wx.navigateTo({ url:`/pages/admin/attendees/attendees?eventId=${this.eventId}` }); },
  async exportCsv() { wx.showLoading({ title:'导出中' }); const res = await wx.cloud.callFunction({ name:'exportCsv', data:{ eventId: this.eventId } }); wx.hideLoading(); if (res.result && res.result.success) { wx.showModal({ title:'导出完成', content:`文件ID: ${res.result.fileID}` }); } else { wx.showModal({ title:'错误', content: res.result.errMsg || '导出失败' }); } }
});
