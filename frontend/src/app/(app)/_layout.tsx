import { Stack } from 'expo-router';
import { View } from 'react-native';

import NowPlayingBar from '@/components/audio/NowPlayingBar';
import { useRoomStore } from '@/stores/roomStore';

export default function AppLayout() {
    const isJoined = useRoomStore((state) => state.isJoined);
    const currentRoom = useRoomStore((state) => state.currentRoom);
    const connectionStatus = useRoomStore(
        (state) => state.connectionStatus,
    );
    const playbackStatus = useRoomStore(
        (state) => state.playbackStatus,
    );
    const currentTrack = useRoomStore(
        (state) => state.currentTrack,
    );

    console.log("APP_LAYOUT", isJoined, currentRoom)


    return (
        <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }} />

            {isJoined && currentRoom && (
                <View
                    style={{
                        position: 'absolute',

                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 10,
                    }}
                >
                    <NowPlayingBar
                        roomName={currentRoom.name}
                        connectionStatus={connectionStatus}
                        playbackStatus={playbackStatus}
                        currentTrack={currentTrack}
                    />
                </View>
            )}
        </View>
    );
}