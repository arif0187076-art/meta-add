import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#142522", teal: { 500: "#15998b", 600: "#0d8176" } }, boxShadow: { soft: "0 12px 36px rgba(20,37,34,.06)" } } },
  plugins: []
};
export default config;
