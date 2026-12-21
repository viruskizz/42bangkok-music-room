
import { useEffect, useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/ui/AppButton';
import { router } from 'expo-router';
import { AudioManager } from '../../audio/AudioManager';
import type { Track } from '../../types/track';

const testTrack: Track = {
    id: '974598159',
    title: 'Audius Test Track',
    artist: 'Test Artist',
    url: 'https://audius-figment-1-validator-18.figment.io/tracks/cidstream/baeaaaiqsebzr5lsd3x47w45fmavmvdrf6htsxahp6fikrjhclj7jmxia6zxp2?signature=%7B%22data%22%3A%22%7B%5C%22cid%5C%22%3A%5C%22baeaaaiqsebzr5lsd3x47w45fmavmvdrf6htsxahp6fikrjhclj7jmxia6zxp2%5C%22%2C%5C%22timestamp%5C%22%3A1797655264000%2C%5C%22trackId%5C%22%3A974598159%2C%5C%22userId%5C%22%3A0%7D%22%2C%22signature%22%3A%220x5e31465e3b7565d8e963f177d921f27f88237c8e1bb4b795e8b2ab38d5ce9b5c0639b1965105597ca8d4687fb8d4841923f52af8ec526673b2fa56a8ba48e84e01%22%7D',
};

const secondaryTrack: Track = {
    id: '9745981009',
    title: 'Audius Secondary Track',
    artist: 'Test Artist #2',
    url: "https://v.monophonic.digital/tracks/cidstream/QmbZ4m5PkW2mPDxdsLJ7gz1cuX8eNXUhSik1fAp6Q22yT9?signature=%7B%22data%22%3A%22%7B%5C%22cid%5C%22%3A%5C%22QmbZ4m5PkW2mPDxdsLJ7gz1cuX8eNXUhSik1fAp6Q22yT9%5C%22%2C%5C%22timestamp%5C%22%3A1797657463000%2C%5C%22trackId%5C%22%3A432130%2C%5C%22userId%5C%22%3A0%7D%22%2C%22signature%22%3A%220xf64a1ab7312593957400d887a4993dd5cce90afebeb2945569e2ac7b47afe9f356b351c77f7518de197c770bd8f8811d4d863ae91e2214567a4ba94603292d1100%22%7D"
}

export default function PreviewScreen() {
    const managerRef = useRef<AudioManager | null>(null);
    const [ready, setReady] = useState(false);
    const [status, setStatus] = useState('Initializing...');

    useEffect(() => {
        const manager = new AudioManager();
        managerRef.current = manager;

        let active = true;

        async function start() {
            try {
                await manager.initialize();

                manager.setRoomPlaylist([testTrack]);

                await manager.playRoomTrack(0);
                manager.seekRoomTo(30)


                if (active) {
                    setReady(true);
                    setStatus('RoomPlayer playing');
                }
            } catch (error) {
                if (active) {
                    setStatus(`Error: ${String(error)}`);
                }
            }
        }

        void start();

        return () => {
            active = false;
            managerRef.current = null;
            void manager.dispose();
        };
    }, []);

    async function preview() {
        try {
            await managerRef.current?.previewTrack(secondaryTrack);
            managerRef.current?.seekPreviewTo(35)

            setStatus('PreviewPlayer playing');
        } catch (error) {
            setStatus(`Preview error: ${String(error)}`);
        }
    }

    async function stopPreview() {
        await managerRef.current?.stopPreview();
        setStatus('Preview stopped');
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>AudioManager Test</Text>
            <Text>Status: {status}</Text>

            <View style={styles.buttons}>
                <Button
                    title="Play Room"
                    disabled={!ready}
                    onPress={() => {
                        void managerRef.current?.playRoom();
                        setStatus('RoomPlayer playing');
                    }}
                />

                {/* <Button
                    title="Pause Room"
                    disabled={!ready}
                    onPress={() => {
                        managerRef.current?.pauseRoom();
                        setStatus('RoomPlayer paused');
                    }}
                /> */}

                <Button
                    title="Preview Track"
                    disabled={!ready}
                    onPress={() => void preview()}
                />

                <Button
                    title="Stop Preview"
                    disabled={!ready}
                    onPress={() => void stopPreview()}
                />


                <AppButton title="Home" onPress={() => router.push('/(auth)/login')}
                    style={{ gap: 50 }} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        gap: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    buttons: {
        gap: 12,
    },
});
