const cloud = require('wx-server-sdk');
cloud.init();
const db = cloud.database();

exports.main = async (event, context) => {
  const { eventId, name, mobile, company, ticketType } = event;
  if (!eventId || !name || !mobile) return { success:false, errMsg:'缺少参数' };
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  // 去重
  const exist = await db.collection('attendees')
    .where(db.command.or([{ eventId, mobile }, { eventId, openid }])).get();
  if (exist.data && exist.data.length > 0) return { success:false, errMsg:'你已报名或手机号已被使用' };

  // 容量检查
  const evtDoc = await db.collection('events').doc(eventId).get().catch(()=>null);
  if (evtDoc && evtDoc.data && evtDoc.data.capacity && evtDoc.data.capacity>0) {
    const cnt = await db.collection('attendees').where({ eventId }).count();
    if (cnt.total >= evtDoc.data.capacity) return { success:false, errMsg:'活动已满' };
  }

  const qrToken = Math.random().toString(36).slice(2,10) + Date.now().toString(36);
  const now = new Date();
  const doc = { eventId, name, mobile, company: company||'', ticketType: ticketType||'普通', openid, qrToken, checkedIn:false, checkInAt:null, createdAt: now };
  const addRes = await db.collection('attendees').add({ data: doc });
  return { success:true, id: addRes._id, qrToken };
};
