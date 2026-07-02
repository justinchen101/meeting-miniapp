const cloud = require('wx-server-sdk');
cloud.init();
const db = cloud.database();

// 初始化示例管理员和事件，用于快速测试
exports.main = async (event, context) => {
  const sampleAdmin = { openid: event.openid || 'SAMPLE_ADMIN_OPENID', name: 'Admin', role: 'admin', createdAt: new Date() };
  const ev = {
    title: event.title || '示例会议',
    description: event.description || '这是示例活动',
    startTime: event.startTime || new Date().toISOString(),
    endTime: event.endTime || new Date(Date.now()+3600*1000).toISOString(),
    location: event.location || '线上',
    capacity: event.capacity || 100,
    status: 'open',
    createdAt: new Date()
  };

  // 插入 admin
  const a = await db.collection('admins').add({ data: sampleAdmin }).catch(()=>null);
  // 插入 event
  const e = await db.collection('events').add({ data: ev }).catch(()=>null);
  return { success:true, admin: a && a._id, event: e && e._id };
};
