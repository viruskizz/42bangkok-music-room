
import { Track } from '@/types/track';
import { BasePlayer } from './BasePlayer';


export class RoomPlayer extends BasePlayer {
    private playlist: Track[] = [];
    private currentIndex = -1;

    private statusSubscription: { remove(): void } | null = null;

    override async initialize() {
        await super.initialize();

        if (!this.player) return;

        this.statusSubscription = this.player.addListener(
            'playbackStatusUpdate',
            (status) => {
                if (status.didJustFinish) {
                    void this.playNext();
                }
            }
        );
    }

    setPlaylist(tracks: Track[]) {
        this.playlist = tracks;
    }

    async playTrack(index: number) {
        const track = this.playlist[index];

        if (!track) return;

        this.currentIndex = index;

        const source = track.localUri ?? track.url;

        await this.setSource(source);
        await this.play();
    }

    async playNext() {
        const nextIndex = this.currentIndex + 1;

        if (nextIndex >= this.playlist.length) {
            this.pause();
            this.seekTo(0);
            return;
        }

        await this.playTrack(nextIndex);
    }

    getCurrentTrack(): Track | null {
        return this.playlist[this.currentIndex] ?? null;
    }

    override async dispose() {
        this.statusSubscription?.remove();
        this.statusSubscription = null;

        await super.dispose();
    }
}
