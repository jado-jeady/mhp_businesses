export const generateReference = () => {
  const y = new Date().getFullYear();
  const n = Math.floor(10000 + Math.random() * 90000);
  return `MHP-${y}-${n}`;
};
