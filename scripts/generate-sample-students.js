const fs = require('fs');
const path = require('path');

const sampleDir = path.join(__dirname, '../public/assets/sample-students');
fs.mkdirSync(sampleDir, { recursive: true });

function cuteStudentSVG(skinColor, hairColor, capColor, goggleColor, gender) {
  const isGirl = gender === 'F';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" rx="40" fill="#f0f9ff"/>
  <!-- 脸部 -->
  <circle cx="100" cy="110" r="50" fill="${skinColor}"/>
  <!-- 头发/泳帽 -->
  <path d="M 50 110 Q 50 40 100 40 T 150 110" fill="${capColor}"/>
  ${isGirl ? `<circle cx="55" cy="115" r="15" fill="${capColor}"/> <circle cx="145" cy="115" r="15" fill="${capColor}"/>` : ''}
  <!-- 泳镜 -->
  <rect x="70" y="85" width="60" height="25" rx="12" fill="${goggleColor}"/>
  <circle cx="85" cy="97" r="8" fill="#ffffff" opacity="0.4"/>
  <circle cx="115" cy="97" r="8" fill="#ffffff" opacity="0.4"/>
  <!-- 眼睛 -->
  <circle cx="85" cy="97" r="4" fill="#09476f"/>
  <circle cx="115" cy="97" r="4" fill="#09476f"/>
  <!-- 腮红 -->
  <circle cx="75" cy="125" r="8" fill="#ff7675" opacity="0.5"/>
  <circle cx="125" cy="125" r="8" fill="#ff7675" opacity="0.5"/>
  <!-- 嘴巴 -->
  <path d="M 90 135 Q 100 145 110 135" stroke="#09476f" stroke-width="4" stroke-linecap="round" fill="none"/>
  <!-- 装饰 -->
  <circle cx="140" cy="60" r="10" fill="#ffffff" opacity="0.3"/>
</svg>`;
}

const students = [
  { name: 'student-boy-1.svg', skin: '#ffefd5', cap: '#02bad6', goggle: '#09476f', gender: 'M' },
  { name: 'student-girl-1.svg', skin: '#ffe4e1', cap: '#fd79a8', goggle: '#2d3436', gender: 'F' },
  { name: 'student-boy-2.svg', skin: '#f5deb3', cap: '#e67e22', goggle: '#2c3e50', gender: 'M' },
  { name: 'student-girl-2.svg', skin: '#fff5ee', cap: '#00cec9', goggle: '#636e72', gender: 'F' },
  { name: 'student-boy-3.svg', skin: '#ffebcd', cap: '#6c5ce7', goggle: '#2d3436', gender: 'M' }
];

students.forEach(s => {
  const content = cuteStudentSVG(s.skin, '', s.cap, s.goggle, s.gender);
  fs.writeFileSync(path.join(sampleDir, s.name), content, 'utf8');
  console.log(`Generated sample student: ${s.name}`);
});
