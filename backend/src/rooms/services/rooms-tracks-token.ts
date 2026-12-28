export const ROOM_TRACKS_OPTIONS = Symbol('ROOM_TRACKS_OPTIONS');

export interface RoomTracksOptions {
  gap: number;
  minGap: number;
}

export const DEFAULT_ROOM_TRACKS_OPTIONS: RoomTracksOptions = {
  gap: 2**16,
  minGap: 1e-6
};