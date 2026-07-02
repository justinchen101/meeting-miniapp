const cloud = require('wx-server-sdk');
cloud.init();
const db = cloud.database();

async function isAdmin(openid) {
  const r = await db.collection('admins').where({ openid }).limit(1).get();
  return (r.data && r.data.length > 0);
}

function toCsv(rows) {
  const cols = ['姓名','手机号','公司','票种','是否签到','报名时间'];
  const lines = [cols.join(',')];
  rows.forEach(r=>{
    const arr = [
      `"${(r.name||'').replace(/"/g,'""')}"`,
      `"${(r.mobile||'').replace(/"/g,'""')}"`,
      `"${(r.company||'').replace(/"/g,'""')}"`,
      `"${(r.ticketType||'').replace(/"/g,'""')}"`,
      `${r.checkedIn ? '是' : '否'}`,
      `"${r.createdAt ? new Date(r.createdAt).toISOString() : ''}"`
    ];
    lines.push(arr.join(','));
  });
  return lines.join('\n');
}

exports.main = async (event, context) => {
  const { eventId } = event;
  const caller = cloud.getWXContext().OPENID;
  if (!await isAdmin(caller)) return { success:false, errMsg:'无权限' };
  if (!eventId) return { success:false, errMsg:'缺少 eventId' };

  const MAX = 1000;
  let all = [];
  const totalRes = await db.collection('attendees').where({ eventId }).count();
  const total = totalRes.total || 0;
  for (let skip=0; skip<total; skip+=MAX) {
    const res = await db.collection('attendees').where({ eventId }).skip(skip).limit(MAX).get();
    all = all.concat(res.data);
  }
  const csv = toCsv(all);
  const buffer = Buffer.from(csv, 'utf8');
  const cloudPath = `exports/${eventId}_${Date.now()}.csv`;
  const uploadRes = await cloud.uploadFile({ cloudPath, fileContent: buffer });
  return { success:true, fileID: uploadRes.fileID, total };
};
