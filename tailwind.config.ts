import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        'sm': '640px',   // 普通手机
        'md': '768px',   // 折叠屏/小平板（含折叠屏外屏与展开态）
        'lg': '1024px',  // iPad / 平板
        'xl': '1280px',  // 桌面显示器 / 电脑
        '2xl': '1536px', // 宽屏 / 多折叠大屏
      },
      colors: {
        primary: "#09476F",
        teal: "#02BAD6",
        breeze: "#E3FAFF",
        orange: "#FF5A36",
      },
    },
  },
  plugins: [],
};
export default config;