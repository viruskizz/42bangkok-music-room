import type { Track } from '@/types/track';
import { create } from 'zustand';

type ConnectionStatus = 'connected' | 'disconnected';
type PlaybackStatus = 'playing' | 'paused' | 'idle';

interface Room {
    id: string;
    name: string;
}

interface RoomState {
    isJoined: boolean;
    currentRoom: Room | null;

    connectionStatus: ConnectionStatus;

    playbackStatus: PlaybackStatus;
    currentTrack: Track | null;

    joinRoom: (room: Room) => void;
    leaveRoom: () => void;
    setConnectionStatus: (status: ConnectionStatus) => void;
    setPlaybackStatus: (status: PlaybackStatus) => void;
    setCurrentTrack: (track: Track | null) => void;
}

export const useRoomStore = create<RoomState>((set) => ({
    // Mock room (for UI testing)
    isJoined: true,
    currentRoom: {
        id: 'mock-room-001',
        name: 'Late Night Music Lounge',
    },

    connectionStatus: 'connected',

    playbackStatus: 'playing',
    currentTrack: {
        id: 'track-001',
        title: 'I\'d do anything for love (but i won\'t do that) - out of the hell remixed',
        artist: 'Meatloaf',
        url: 'https://example.com/mock-track.mp3',
    },

    // Actions
    joinRoom: (room) =>
        set({
            isJoined: true,
            currentRoom: room,
            connectionStatus: 'connected',
            playbackStatus: 'idle',
            currentTrack: null,
        }),

    leaveRoom: () =>
        set({
            isJoined: false,
            currentRoom: null,
            connectionStatus: 'disconnected',
            playbackStatus: 'idle',
            currentTrack: null,
        }),

    setConnectionStatus: (status) =>
        set({ connectionStatus: status }),

    setPlaybackStatus: (status) =>
        set({ playbackStatus: status }),

    setCurrentTrack: (track) =>
        set({ currentTrack: track }),
}));