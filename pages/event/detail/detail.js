Page({
  data:{ event:{}, isAdmin:false },
  onLoad(options) { this.eventId = options.id; this.load(); wx.cloud.callFunction({ name:'adminAuth' }).then(res=>{ if(res.result && res.result.isAdmin) this.setData({ isAdmin:true }); }).catch(()=>{}); },
  async load() { const db = wx.cloud.database(); const res = await db.collection('events').doc(this.eventId).get(); this.setData({ event: res.data || {} }); },
  goRegister() { wx.navigateTo({ url:`/pages/register/register?eventId=${this.eventId}` }); },
  openAdmin() { wx.navigateTo({ url:`/pages/admin/dashboard/dashboard?eventId=${this.eventId}` }); }
});
