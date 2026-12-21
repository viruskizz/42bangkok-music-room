import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useAudio } from '@/contexts/AudioContext';
import type { Track } from '@/types/track';
import MarqueeText from '../../audio/MarqueeText';

type ConnectionStatus = 'connected' | 'disconnected';
type PlaybackStatus = 'playing' | 'paused' | 'idle';

interface NowPlayingBarProps {
    roomName: string;
    connectionStatus: ConnectionStatus;
    playbackStatus: PlaybackStatus;
    currentTrack: Track | null;
}

export default function NowPlayingBar({
    roomName,
    connectionStatus,
    playbackStatus,
    currentTrack,
}: NowPlayingBarProps) {
    const audio = useAudio();

    const [isMuted, setIsMuted] = useState(
        audio.isRoomMutedState(),
    );

    const toggleMute = () => {
        setIsMuted(audio.toggleRoomMute());
    };

    const trackText = currentTrack
        ? `${currentTrack.title} / ${currentTrack.artist}`
        : 'Nothing playing';

    const statusLabel = playbackStatus.toUpperCase();

    return (
        <View style={styles.container}>
            {/* Room name and connection indicator */}
            <Pressable
                style={styles.roomHeader}
                onPress={() => router.push('/(app)/room')}
                accessibilityRole="button"
                accessibilityLabel={`Open room ${roomName}`}
            >
                <View
                    style={[
                        styles.connectionDot,
                        connectionStatus === 'connected'
                            ? styles.connected
                            : styles.disconnected,
                    ]}
                    accessibilityLabel={
                        connectionStatus === 'connected'
                            ? 'Backend connected'
                            : 'Backend disconnected'
                    }
                />

                <Text style={styles.roomName} numberOfLines={1}>
                    {roomName}
                </Text>
            </Pressable>

            {/* Playback information and mute */}
            <View style={styles.playbackRow}>
                <Pressable
                    style={styles.trackLink}
                    onPress={() => router.push('/(app)/room')}
                    accessibilityRole="button"
                    accessibilityLabel="Open room player"
                >
                    <Text style={styles.playbackStatus}>
                        {statusLabel}
                    </Text>

                    <MarqueeText text={trackText} />
                </Pressable>

                <Pressable
                    style={styles.muteButton}
                    onPress={toggleMute}
                    accessibilityRole="button"
                    accessibilityLabel={isMuted ? 'Unmute room' : 'Mute room'}
                >
                    <Ionicons
                        name={isMuted ? 'volume-mute' : 'volume-high'}
                        size={22}
                        color="#FFFFFF"
                    />
                </Pressable>

                <Pressable
                    onPress={() => router.push('/(app)/room')}
                    accessibilityRole="button"
                    accessibilityLabel="Open room"
                >
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#AAAAAA"
                    />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        backgroundColor: '#252525',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 10,
        borderRadius: 0,
    },
    roomHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    connectionDot: {
        width: 9,
        height: 9,
        borderRadius: 5,
    },
    connected: {
        backgroundColor: '#22C55E',
    },
    disconnected: {
        backgroundColor: '#EF4444',
    },
    roomName: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
    },
    playbackRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 36,
    },
    trackLink: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minWidth: 0,
    },
    playbackStatus: {
        color: '#AAAAAA',
        fontSize: 11,
        fontWeight: '700',
    },
    muteButton: {
        padding: 6,
        alignSelf: 'center',
    },
});