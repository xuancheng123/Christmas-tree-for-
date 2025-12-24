
export enum TreeState {
  TREE = 'TREE',
  SCATTER = 'SCATTER',
  FOCUS = 'FOCUS'
}

export interface PhotoData {
  id: string;
  url: string;
}

export interface HandData {
  isOpen: boolean;
  isFist: boolean;
  isGrabbing: boolean;
  rotation: number; // in radians
  position: { x: number; y: number };
  detected: boolean;
}
