const cloud = require('wx-server-sdk');
cloud.init();
const db = cloud.database();

exports.main = async (event, context) => {
  const { attendeeId, eventId, qrToken } = event;
  if (!attendeeId && !(eventId && qrToken)) return { success:false, errMsg:'参数不足' };

  let attendee = null;
  if (attendeeId) {
    const att = await db.collection('attendees').doc(attendeeId).get().catch(()=>null);
    if (!att || !att.data) return { success:false, errMsg:'未找到报名' };
    attendee = att.data;
  } else {
    const q = await db.collection('attendees').where({ eventId, qrToken }).limit(1).get();
    if (!q.data || q.data.length===0) return { success:false, errMsg:'未找到报名 (token)' };
    attendee = q.data[0];
  }

  const pagePath = `pages/admin/checkin/checkin?attendeeId=${attendee._id}&token=${attendee.qrToken}`;
  try {
    const result = await cloud.openapi.wxacode.getUnlimited({ scene: `aid=${attendee._id}`, page: 'pages/admin/checkin/checkin', width: 430 });
    const timestamp = Date.now();
    const cloudPath = `wxacode/${attendee.eventId || 'default'}/${attendee._id}_${timestamp}.png`;
    const uploadRes = await cloud.uploadFile({ cloudPath, fileContent: result.buffer });
    return { success:true, fileID: uploadRes.fileID, cloudPath };
  } catch (err) {
    return { success:false, errMsg: err.message || String(err) };
  }
};
