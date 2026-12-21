
import type { Track } from '../types/track';
import { BasePlayer } from './BasePlayer';

export class PreviewPlayer extends BasePlayer {
    private statusSubscription: { remove(): void } | null = null;

    private onPreviewFinished?: () => void;

    override async initialize() {
        await super.initialize();

        if (!this.player) return;

        this.statusSubscription = this.player.addListener(
            'playbackStatusUpdate',
            (status) => {
                if (status.didJustFinish) {
                    this.onPreviewFinished?.();
                }
            }
        );
    }

    async previewTrack(
        track: Track,
        onFinished?: () => void
    ) {
        this.onPreviewFinished = onFinished;

        const source = track.previewUrl ?? track.url;

        await this.setSource(source);
        await this.play();
    }

    async stopPreview() {
        this.pause();
        this.seekTo(0);
        this.onPreviewFinished = undefined;
    }

    override async dispose() {
        this.statusSubscription?.remove();
        this.statusSubscription = null;
        this.onPreviewFinished = undefined;

        await super.dispose();
    }
}
