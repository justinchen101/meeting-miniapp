Page({
  data:{ events: [] },
  onLoad() { this.fetch(); },
  async fetch() { wx.showLoading({ title:'加载中' }); const db = wx.cloud.database(); const res = await db.collection('events').orderBy('startTime','desc').get(); wx.hideLoading(); this.setData({ events: res.data || [] }); },
  create() { wx.navigateTo({ url:'/pages/admin/eventForm/eventForm' }); },
  edit(e) { const id = e.currentTarget.dataset.id; wx.navigateTo({ url:`/pages/admin/eventForm/eventForm?id=${id}` }); }
});
