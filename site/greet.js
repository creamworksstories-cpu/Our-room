// 小人记得你：上次什么时候来、连续来了几天，都只记在访客自己的浏览器里。
const DAY = 86400e3;
const dateOf = (t) => { const d = new Date(t); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60e3) / DAY); };

// 这次来了，更新记录。was 是上次的记录，第一次来就是 null
export function visit(was, now) {
  const today = dateOf(now);
  if (!was?.last) return { last: now, count: 1, streak: 1 };
  const gap = today - dateOf(was.last);
  return { last: now, count: was.count + 1, streak: gap === 1 ? was.streak + 1 : gap === 0 ? was.streak : 1 };
}

// 该由谁说什么。name、face 是在街机上榜时选的，没选过就是空的
export function greeting(was, now, { name = '', face = 'none' } = {}) {
  const say = (who, line) => {
    const other = { owner: 'friend', friend: 'owner', aguang: 'owner' }[who];
    return { who: who === face ? other : who, line }; // 自己不会跟自己打招呼
  };
  const call = name ? `${name}，` : '';
  if (!was?.last) return say('owner', '新来的？随便坐，火锅滚了');
  const gap = dateOf(now) - dateOf(was.last);
  const { streak } = visit(was, now);
  const hour = new Date(now).getHours();
  if (gap >= 7) return say('owner', `${call}你终于来了！猫都忘记你了`);
  if (gap >= 2) return say('friend', `${call}你 ${gap} 天没来了！`);
  if (now - was.last < 10 * 60e3) return say('aguang', `${call}又是你？`);
  if (hour < 5) return say('friend', `${call}这么晚，还不睡？`);
  if (gap === 1 && streak >= 3) return say('friend', `${call}连来 ${streak} 天！录取！`);
  if (hour < 11) return say('owner', `${call}早安`);
  if (gap === 0) return say('aguang', `${call}今天第几次来了？`);
  return say('owner', `${call}你来啦`);
}
