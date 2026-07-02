Page({
  data:{ attendees: [] },
  onLoad(options) { this.eventId = options.eventId; this.fetch(); },
  async fetch() { wx.showLoading({ title:'加载中' }); const db = wx.cloud.database(); const res = await db.collection('attendees').where({ eventId: this.eventId }).orderBy('createdAt','desc').get(); wx.hideLoading(); this.setData({ attendees: res.data || [] }); }
});
