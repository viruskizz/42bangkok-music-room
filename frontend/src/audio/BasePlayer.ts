
import { AudioPlayer, createAudioPlayer } from 'expo-audio';

export abstract class BasePlayer {
    protected player: AudioPlayer | null = null;

    protected volume = 1;
    protected isInitialized = false;

    async initialize() {
        if (this.isInitialized) return;

        this.player = createAudioPlayer(null);
        this.isInitialized = true;
    }

    async setSource(url: string) {
        await this.ensureInitialized();

        this.player!.replace(url);
    }

    async play() {
        await this.ensureInitialized();
        this.player!.play();
    }

    pause() {
        this.player?.pause();
    }

    seekTo(seconds: number) {
        this.player?.seekTo(seconds);
    }

    setVolume(volume: number) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.player)
            this.player.volume = this.volume;
    }

    getCurrentTime(): number {
        return this.player?.currentTime ?? 0;
    }

    getDuration(): number {
        return this.player?.duration ?? 0;
    }

    protected async ensureInitialized() {
        if (!this.isInitialized) {
            await this.initialize();
        }
    }

    async dispose() {
        this.player?.remove();
        this.player = null;
        this.isInitialized = false;
    }
}
