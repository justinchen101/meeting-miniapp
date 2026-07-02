Page({
  data:{ events: [] },
  onLoad() { this.fetchEvents(); },
  async fetchEvents() {
    wx.showLoading({ title:'加载中' });
    const db = wx.cloud.database();
    const res = await db.collection('events').orderBy('startTime','asc').get();
    wx.hideLoading();
    this.setData({ events: res.data || [] });
  },
  openEvent(e) {
    const id = e.currentTarget.dataset.id || (e.currentTarget.dataset && e.currentTarget.dataset._id);
    wx.navigateTo({ url:`/pages/event/detail/detail?id=${id}` });
  }
});
