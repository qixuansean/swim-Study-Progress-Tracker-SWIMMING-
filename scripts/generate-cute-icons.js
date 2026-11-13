const fs = require('fs');
const path = require('path');

const levelsDir = path.join(__dirname, '../public/assets/levels');
const avatarsDir = path.join(__dirname, '../public/assets/avatars');

fs.mkdirSync(levelsDir, { recursive: true });
fs.mkdirSync(avatarsDir, { recursive: true });

// Helper to wrap SVG
function svgWrap(content, bg = '#e3faff') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="${bg}"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#09476f" flood-opacity="0.12"/>
    </filter>
  </defs>
  <rect width="200" height="200" rx="40" fill="url(#bg)"/>
  <g filter="url(#shadow)">
    ${content}
  </g>
</svg>`;
}

const icons = [
  {
    name: 'level-01-chick.svg',
    bg: '#fff9e6',
    svg: `
      <!-- 小鸡游泳圈 -->
      <circle cx="100" cy="115" r="45" fill="#ff5a36" />
      <circle cx="100" cy="115" r="30" fill="#fff9e6" />
      <path d="M 60 115 Q 100 135 140 115" stroke="#e04825" stroke-width="6" stroke-linecap="round" fill="none"/>
      <!-- 小鸡身体 -->
      <circle cx="100" cy="95" r="32" fill="#ffcc00" />
      <!-- 翅膀 -->
      <ellipse cx="72" cy="100" rx="10" ry="14" fill="#e6b800" transform="rotate(-20 72 100)"/>
      <ellipse cx="128" cy="100" rx="10" ry="14" fill="#e6b800" transform="rotate(20 128 100)"/>
      <!-- 眼睛 -->
      <circle cx="90" cy="88" r="4" fill="#09476f"/>
      <circle cx="110" cy="88" r="4" fill="#09476f"/>
      <!-- 嘴巴 -->
      <polygon points="95,95 105,95 100,105" fill="#ff5a36"/>
      <!-- 水波纹 -->
      <path d="M 40 150 Q 55 140 70 150 T 100 150 T 130 150 T 160 150" stroke="#02bad6" stroke-width="4" stroke-linecap="round" fill="none"/>
    `
  },
  {
    name: 'level-02-turtle.svg',
    bg: '#eafaf1',
    svg: `
      <!-- 乌龟壳 -->
      <ellipse cx="100" cy="105" rx="42" ry="34" fill="#2ecc71" />
      <ellipse cx="100" cy="105" rx="34" ry="26" fill="#27ae60" />
      <!-- 纹路 -->
      <line x1="100" y1="79" x2="100" y2="131" stroke="#2ecc71" stroke-width="3"/>
      <line x1="66" y1="105" x2="134" y2="105" stroke="#2ecc71" stroke-width="3"/>
      <!-- 头 -->
      <circle cx="146" cy="95" r="14" fill="#2ecc71"/>
      <circle cx="150" cy="92" r="3" fill="#09476f"/>
      <!-- 四肢 -->
      <ellipse cx="70" cy="78" rx="8" ry="12" fill="#2ecc71" transform="rotate(-30 70 78)"/>
      <ellipse cx="130" cy="78" rx="8" ry="12" fill="#2ecc71" transform="rotate(30 130 78)"/>
      <ellipse cx="72" cy="130" rx="8" ry="12" fill="#2ecc71" transform="rotate(30 72 130)"/>
      <ellipse cx="128" cy="130" rx="8" ry="12" fill="#2ecc71" transform="rotate(-30 128 130)"/>
      <!-- 水波 -->
      <path d="M 40 160 Q 70 150 100 160 T 160 160" stroke="#02bad6" stroke-width="4" stroke-linecap="round" fill="none"/>
    `
  },
  {
    name: 'level-03-frog.svg',
    bg: '#ebfdef',
    svg: `
      <!-- 青蛙身体 -->
      <ellipse cx="100" cy="110" rx="45" ry="36" fill="#2ecc71"/>
      <!-- 眼睛 -->
      <circle cx="75" cy="72" r="14" fill="#2ecc71"/>
      <circle cx="75" cy="70" r="6" fill="#ffffff"/>
      <circle cx="75" cy="70" r="3" fill="#09476f"/>
      <circle cx="125" cy="72" r="14" fill="#2ecc71"/>
      <circle cx="125" cy="70" r="6" fill="#ffffff"/>
      <circle cx="125" cy="70" r="3" fill="#09476f"/>
      <!-- 嘴巴笑脸 -->
      <path d="M 85 110 Q 100 125 115 110" stroke="#1e8449" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- 腮红 -->
      <circle cx="80" cy="105" r="6" fill="#ff8383" opacity="0.6"/>
      <circle cx="120" cy="105" r="6" fill="#ff8383" opacity="0.6"/>
      <!-- 水波 -->
      <path d="M 35 155 Q 65 145 100 155 T 165 155" stroke="#02bad6" stroke-width="4" stroke-linecap="round" fill="none"/>
    `
  },
  {
    name: 'level-04-penguin.svg',
    bg: '#eaf4fd',
    svg: `
      <!-- 企鹅身体 -->
      <ellipse cx="100" cy="105" rx="38" ry="46" fill="#2c3e50"/>
      <!-- 白肚皮 -->
      <ellipse cx="100" cy="110" rx="28" ry="36" fill="#ffffff"/>
      <!-- 眼睛 -->
      <circle cx="88" cy="82" r="4" fill="#2c3e50"/>
      <circle cx="112" cy="82" r="4" fill="#2c3e50"/>
      <!-- 嘴巴 -->
      <polygon points="94,92 106,92 100,102" fill="#f39c12"/>
      <!-- 小翅膀 -->
      <ellipse cx="60" cy="105" rx="8" ry="20" fill="#2c3e50" transform="rotate(15 60 105)"/>
      <ellipse cx="140" cy="105" rx="8" ry="20" fill="#2c3e50" transform="rotate(-15 140 105)"/>
      <!-- 脚蹼 -->
      <ellipse cx="85" cy="153" rx="10" ry="5" fill="#f39c12"/>
      <ellipse cx="115" cy="153" rx="10" ry="5" fill="#f39c12"/>
    `
  },
  {
    name: 'level-05-duck.svg',
    bg: '#fffbee',
    svg: `
      <!-- 小鸭身体 -->
      <ellipse cx="105" cy="110" rx="42" ry="32" fill="#f1c40f"/>
      <!-- 头部 -->
      <circle cx="75" cy="85" r="24" fill="#f1c40f"/>
      <!-- 眼睛 -->
      <circle cx="68" cy="80" r="3.5" fill="#09476f"/>
      <!-- 嘴巴 -->
      <path d="M 45 86 Q 58 82 55 92 Z" fill="#e67e22"/>
      <!-- 翅膀 -->
      <ellipse cx="100" cy="105" rx="14" ry="8" fill="#d4ac0d" transform="rotate(20 100 105)"/>
      <!-- 水波 -->
      <path d="M 35 150 Q 70 140 105 150 T 175 150" stroke="#02bad6" stroke-width="4" stroke-linecap="round" fill="none"/>
    `
  },
  {
    name: 'level-06-otter.svg',
    bg: '#fef5ec',
    svg: `
      <!-- 水獭身体 -->
      <ellipse cx="100" cy="115" rx="36" ry="28" fill="#d35400"/>
      <!-- 头部 -->
      <circle cx="100" cy="80" r="26" fill="#e67e22"/>
      <!-- 耳朵 -->
      <circle cx="82" cy="65" r="7" fill="#d35400"/>
      <circle cx="118" cy="65" r="7" fill="#d35400"/>
      <!-- 脸庞浅色 -->
      <ellipse cx="100" cy="88" rx="16" ry="12" fill="#f39c12"/>
      <!-- 眼睛与鼻子 -->
      <circle cx="90" cy="82" r="3.5" fill="#09476f"/>
      <circle cx="110" cy="82" r="3.5" fill="#09476f"/>
      <circle cx="100" cy="88" r="4" fill="#09476f"/>
      <!-- 尾巴 -->
      <path d="M 130 115 Q 165 110 160 90" stroke="#d35400" stroke-width="12" stroke-linecap="round" fill="none"/>
      <!-- 水波 -->
      <path d="M 40 155 Q 70 145 100 155 T 160 155" stroke="#02bad6" stroke-width="4" stroke-linecap="round" fill="none"/>
    `
  },
  {
    name: 'level-07-dolphin.svg',
    bg: '#e3faff',
    svg: `
      <!-- 海豚身体 -->
      <path d="M 40 120 Q 80 70 140 90 Q 170 100 175 80 Q 170 115 130 130 Q 80 145 40 120 Z" fill="#02bad6"/>
      <!-- 背鳍 -->
      <path d="M 100 95 Q 110 75 120 98 Z" fill="#09476f"/>
      <!-- 尾鳍 -->
      <path d="M 165 85 Q 185 70 180 60 Q 175 75 160 80 Z" fill="#02bad6"/>
      <!-- 眼睛 -->
      <circle cx="65" cy="102" r="3.5" fill="#09476f"/>
      <!-- 微笑嘴巴 -->
      <path d="M 50 112 Q 60 118 68 110" stroke="#09476f" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <!-- 水花 -->
      <circle cx="30" cy="135" r="4" fill="#ffffff" opacity="0.8"/>
      <circle cx="20" cy="145" r="3" fill="#ffffff" opacity="0.6"/>
    `
  },
  {
    name: 'level-08-shark.svg',
    bg: '#edf8fb',
    svg: `
      <!-- 鲨鱼身体 -->
      <path d="M 40 110 Q 90 60 150 100 Q 175 110 170 95 Q 160 125 130 130 Q 80 140 40 110 Z" fill="#7f8c8d"/>
      <!-- 白色腹部 -->
      <path d="M 55 118 Q 95 135 135 125 Q 100 145 55 118 Z" fill="#ecf0f1"/>
      <!-- 背鳍 -->
      <path d="M 95 82 Q 105 50 120 90 Z" fill="#7f8c8d"/>
      <!-- 眼睛 -->
      <circle cx="62" cy="98" r="3.5" fill="#09476f"/>
      <!-- 腮裂 -->
      <line x1="78" y1="102" x2="78" y2="112" stroke="#2c3e50" stroke-width="2"/>
      <line x1="84" y1="102" x2="84" y2="112" stroke="#2c3e50" stroke-width="2"/>
      <!-- 水波 -->
      <path d="M 35 155 Q 70 145 105 155 T 165 155" stroke="#02bad6" stroke-width="4" stroke-linecap="round" fill="none"/>
    `
  },
  {
    name: 'level-09-octopus.svg',
    bg: '#fceef5',
    svg: `
      <!-- 章鱼头 -->
      <ellipse cx="100" cy="85" rx="34" ry="38" fill="#e84393"/>
      <!-- 眼睛 -->
      <circle cx="88" cy="80" r="5" fill="#ffffff"/>
      <circle cx="88" cy="80" r="2.5" fill="#09476f"/>
      <circle cx="112" cy="80" r="5" fill="#ffffff"/>
      <circle cx="112" cy="80" r="2.5" fill="#09476f"/>
      <!-- 腮红 -->
      <circle cx="78" cy="92" r="5" fill="#ff7675" opacity="0.6"/>
      <circle cx="122" cy="92" r="5" fill="#ff7675" opacity="0.6"/>
      <!-- 触手 -->
      <path d="M 75 115 Q 65 145 50 135" stroke="#e84393" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M 85 120 Q 80 155 70 150" stroke="#e84393" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M 115 120 Q 120 155 130 150" stroke="#e84393" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M 125 115 Q 135 145 150 135" stroke="#e84393" stroke-width="8" stroke-linecap="round" fill="none"/>
      <!-- 水泡 -->
      <circle cx="145" cy="55" r="6" fill="#02bad6" opacity="0.5"/>
      <circle cx="158" cy="40" r="4" fill="#02bad6" opacity="0.4"/>
    `
  },
  {
    name: 'level-10-whale.svg',
    bg: '#e3faff',
    svg: `
      <!-- 鲸鱼身体 -->
      <ellipse cx="100" cy="110" rx="55" ry="38" fill="#09476f"/>
      <!-- 白色大肚皮 -->
      <path d="M 55 115 Q 100 150 145 115 Z" fill="#ffffff"/>
      <!-- 尾巴 -->
      <path d="M 145 100 Q 175 75 180 65 Q 170 95 145 110 Z" fill="#09476f"/>
      <!-- 眼睛 -->
      <circle cx="72" cy="100" r="4" fill="#ffffff"/>
      <circle cx="72" cy="100" r="2" fill="#09476f"/>
      <!-- 喷水 -->
      <path d="M 85 72 Q 75 45 60 55" stroke="#02bad6" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M 90 72 Q 100 45 115 55" stroke="#02bad6" stroke-width="3" stroke-linecap="round" fill="none"/>
      <circle cx="60" cy="53" r="3" fill="#02bad6"/>
      <circle cx="115" cy="53" r="3" fill="#02bad6"/>
    `
  }
];

// Write level icons
icons.forEach(item => {
  const filePath = path.join(levelsDir, item.name);
  fs.writeFileSync(filePath, svgWrap(item.svg, item.bg), 'utf8');
  console.log(`Generated: ${item.name}`);
});

// Default student avatar
const avatarSvg = svgWrap(`
  <!-- 游泳小可爱头像 -->
  <circle cx="100" cy="110" r="48" fill="#ffefd5"/>
  <!-- 游泳帽 -->
  <path d="M 52 100 Q 100 40 148 100 Z" fill="#02bad6"/>
  <!-- 泳镜 -->
  <rect x="75" y="90" width="50" height="22" rx="11" fill="#09476f"/>
  <circle cx="90" cy="101" r="7" fill="#e3faff"/>
  <circle cx="110" cy="101" r="7" fill="#e3faff"/>
  <!-- 微笑脸颊 -->
  <circle cx="76" cy="122" r="6" fill="#ff7675" opacity="0.6"/>
  <circle cx="124" cy="122" r="6" fill="#ff7675" opacity="0.6"/>
  <path d="M 92 125 Q 100 133 108 125" stroke="#09476f" stroke-width="3" stroke-linecap="round" fill="none"/>
`, '#e3faff');

fs.writeFileSync(path.join(avatarsDir, 'default-student.svg'), avatarSvg, 'utf8');
console.log('Generated: default-student.svg');

// Also copy them over to public/animals/ so the app instantly picks them up!
const animalsDir = path.join(__dirname, '../public/animals');
fs.mkdirSync(animalsDir, { recursive: true });
icons.forEach(item => {
  fs.copyFileSync(path.join(levelsDir, item.name), path.join(animalsDir, item.name));
});
console.log('Copied all level icons to public/animals/ successfully!');
