
import type { Track } from '../types/track';
import { PreviewPlayer } from './PreviewPlayer';
import { RoomPlayer } from './RoomPlayer';

export class AudioManager {
    private roomPlayer: RoomPlayer;
    private previewPlayer: PreviewPlayer;

    private roomVolume = 1;
    private isPreviewing = false;
    private isRoomMuted = false;


    constructor() {
        this.roomPlayer = new RoomPlayer();
        this.previewPlayer = new PreviewPlayer();
    }

    async initialize() {
        await Promise.all([
            this.roomPlayer.initialize(),
            this.previewPlayer.initialize(),
        ]);
    }

    // Room playback

    setRoomPlaylist(tracks: Track[]) {
        this.roomPlayer.setPlaylist(tracks);
    }

    isRoomMutedState() {
        return this.isRoomMuted;
    }


    async playRoomTrack(index: number) {
        await this.roomPlayer.playTrack(index);
    }

    pauseRoom() {
        this.roomPlayer.pause();
    }

    async playRoom() {
        await this.roomPlayer.play();
    }

    toggleRoomMute(): boolean {
        this.isRoomMuted = !this.isRoomMuted;

        if (!this.isPreviewing) {
            this.roomPlayer.setVolume(
                this.isRoomMuted ? 0 : this.roomVolume
            );
        }

        return this.isRoomMuted;
    }

    resetRoomMute() {
        this.isRoomMuted = false;

        if (!this.isPreviewing) {
            this.roomPlayer.setVolume(this.roomVolume);
        }
    }

    seekRoomTo(seconds: number) {
        this.roomPlayer.seekTo(seconds)
    }

    seekPreviewTo(seconds: number) {
        this.previewPlayer.seekTo(seconds)
    }


    setRoomVolume(volume: number) {
        this.roomVolume = Math.max(0, Math.min(1, volume));

        if (!this.isPreviewing) {
            this.roomPlayer.setVolume(
                this.isRoomMuted ? 0 : this.roomVolume
            );
        }
    }


    private async fadeRoomIn(durationMs = 1000) {
        const steps = 20;
        const interval = durationMs / steps;

        const targetVolume = this.isRoomMuted
            ? 0
            : this.roomVolume;

        for (let i = 1; i <= steps; i++) {
            this.roomPlayer.setVolume(
                targetVolume * (i / steps)
            );

            await new Promise(resolve =>
                setTimeout(resolve, interval)
            );
        }
    }

    // Preview playback
    async previewTrack(track: Track) {
        this.isPreviewing = true;

        // Keep room playback running, but mute its output.
        this.roomPlayer.setVolume(0);
        this.previewPlayer.seekTo(30)

        try {
            await this.previewPlayer.previewTrack(track, () => {
                void this.stopPreview();
            });
        } catch (error) {
            await this.stopPreview();
            throw error;
        }
    }

    async stopPreview() {
        if (!this.isPreviewing) return;

        this.isPreviewing = false;

        await this.previewPlayer.stopPreview();

        // Restore the room's previous volume.
        // this.roomPlayer.setVolume(this.roomVolume);
        await this.fadeRoomIn(1000);
        if (this.isRoomMuted) {
            this.roomPlayer.setVolume(0);
        }
    }

    // Cleanup

    async dispose() {
        await Promise.all([
            this.roomPlayer.dispose(),
            this.previewPlayer.dispose(),
        ]);
    }
}
