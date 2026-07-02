const cloud = require('wx-server-sdk');
cloud.init();
const db = cloud.database();

exports.main = async (event, context) => {
  const openid = cloud.getWXContext().OPENID;
  const r = await db.collection('admins').where({ openid }).limit(1).get();
  if (r.data && r.data.length>0) return { success:true, isAdmin:true, admin: r.data[0] };
  return { success:true, isAdmin:false };
};
