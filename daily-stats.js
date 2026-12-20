/**

 * عدّاد رسائل يومي — من 12 منتصف الليل

 */

export default async function before(m) {

  try {

    if (!m || !m.chat || !m.sender) return false;

    if (String(m.chat).indexOf("status@broadcast") !== -1) return false;

    if (String(m.chat).indexOf("@newsletter") !== -1) return false;

    if (!String(m.chat).endsWith("@g.us")) return false;

    if (m.fromMe) return false;

    var today = getTodayKey();

    if (!global.dailyStats || global.dailyStats.date !== today) {

      global.dailyStats = { date: today, groups: {}, listCache: [] };

    }

    var g = global.dailyStats.groups;

    if (!g[m.chat]) g[m.chat] = { total: 0, users: {} };

    g[m.chat].total = (g[m.chat].total || 0) + 1;

    g[m.chat].users[m.sender] = (g[m.chat].users[m.sender] || 0) + 1;

  } catch (e) {}

  return false;

}

function getTodayKey() {

  var d = new Date();

  var y = d.getFullYear();

  var m = d.getMonth() + 1;

  var day = d.getDate();

  var mm = m < 10 ? "0" + m : String(m);

  var dd = day < 10 ? "0" + day : String(day);

  return y + "-" + mm + "-" + dd;

}