const cloud = require('wx-server-sdk');
cloud.init();
const db = cloud.database();

async function isAdmin(openid) {
  const r = await db.collection('admins').where({ openid }).limit(1).get();
  return (r.data && r.data.length>0);
}

exports.main = async (event, context) => {
  const { attendeeId, eventId, qrToken, method } = event;
  const callerOpenid = cloud.getWXContext().OPENID;
  if (!await isAdmin(callerOpenid)) return { success:false, errMsg:'无权限，需管理员' };

  let attendeeDoc = null;
  if (attendeeId) {
    attendeeDoc = await db.collection('attendees').doc(attendeeId).get().catch(()=>null);
    if (!attendeeDoc || !attendeeDoc.data) return { success:false, errMsg:'未找到报名信息' };
  } else if (eventId && qrToken) {
    const q = await db.collection('attendees').where({ eventId, qrToken }).limit(1).get();
    if (!q.data || q.data.length===0) return { success:false, errMsg:'未找到报名信息（token）' };
    attendeeDoc = { data: q.data[0] };
  } else {
    return { success:false, errMsg:'参数不足' };
  }

  const attendee = attendeeDoc.data;
  if (attendee.checkedIn) return { success:false, errMsg:'已签到' };

  const now = new Date();
  const up = await db.collection('attendees').doc(attendee._id).update({ data:{ checkedIn:true, checkInAt: now } }).catch(e=>({ error: e }));
  if (up && up.stats && up.stats.updated === 1) {
    await db.collection('checkins').add({ data:{ eventId: attendee.eventId, attendeeId: attendee._id, adminOpenid: callerOpenid, method: method || 'scan', timestamp: now } }).catch(()=>{});
    return { success:true, attendeeId: attendee._id, name: attendee.name };
  }
  return { success:false, errMsg:'签到失败' };
};
