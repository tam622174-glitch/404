export type PetMood = "Happy" | "Dizzy" | "Angry" | "Hyperactive" | "Panicked";

export interface SandboxItem {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  emoji: string;
  color: string;
  rotation: number;
  angularVelocity: number;
  scale: number;
}

export interface OracleReply {
  reply: string;
  sentiment: string;
  action: string;
  glowColor: string;
}

export interface BizarreIdea {
  id: string;
  titleArabic: string;
  titleEnglish: string;
  descArabic: string;
  descEnglish: string;
  funnyStat: string;
  category: "scientific" | "household" | "cosmic" | "food" | "cyber";
  icon: string;
}
