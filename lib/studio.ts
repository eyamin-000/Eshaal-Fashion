export const maxPhotoBytes = 2 * 1024 * 1024;
export const shades = ["Champagne", "Onyx", "Ruby", "Teal", "Ivory", "Rose"] as const;
export const patterns = ["Plain", "Jamdani", "Kantha"] as const;
export const extras = ["Jhumka", "Bangles", "Clutch"] as const;
export type Accessory = typeof extras[number];
export type Look = {
  garment: number;
  color: number;
  pattern: number;
  height: number;
  build: number;
  skin: number;
  accessories: Accessory[];
};
export const initialLook: Look = {
  garment: 0, color: 0, pattern: 1, height: 168, build: 38, skin: 52, accessories: ["Jhumka"],
};
