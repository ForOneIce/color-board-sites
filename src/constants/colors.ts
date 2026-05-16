export const WATERCOLOR_PALETTE = [
  { name: '樱花粉', value: '#F4B8C1' },
  { name: '天空蓝', value: '#A8D8EA' },
  { name: '淡丁香', value: '#C3B1E1' },
  { name: '薄荷绿', value: '#A8E6CF' },
  { name: '鹅黄', value: '#F9E4B7' },
  { name: '珊瑚橙', value: '#FFAD9F' },
  { name: '杏仁米', value: '#EDD9C0' },
  { name: '玫瑰金', value: '#EAACB8' },
  { name: '海沫', value: '#B2DFDB' },
  { name: '藤萝紫', value: '#D4B8E0' },
  { name: '晨雾灰', value: '#CFD8DC' },
  { name: '嫩绿', value: '#C8E6C9' },
  { name: '奶白', value: '#FFF9E6' },
  { name: '浅杏', value: '#FFE0B2' },
  { name: '冰蓝', value: '#B3E5FC' },
  { name: '浅红', value: '#FFCDD2' },
  { name: '丁香蓝', value: '#BBDEFB' },
  { name: '嫩粉', value: '#FCE4EC' },
  { name: '苔藓', value: '#DCEDC8' },
  { name: '薰衣草', value: '#E1BEE7' },
];

export const getRandomWatercolor = (): string => {
  return WATERCOLOR_PALETTE[Math.floor(Math.random() * WATERCOLOR_PALETTE.length)].value;
};

export const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
};

export const getLuminance = (hex: string): number => {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  const { r, g, b } = rgb;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

export const getTextColor = (bgColor: string): string => {
  return getLuminance(bgColor) > 0.6 ? '#5a5a6a' : '#ffffff';
};
