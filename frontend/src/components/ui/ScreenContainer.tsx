import { BackgroundConfig } from '@/constants/background';
import {
    Image,
    ScrollView,
    StyleSheet,
    View,
    ViewProps,
    useWindowDimensions,
} from 'react-native';


type ScreenContainerProps = ViewProps;

const TILE_SIZE = 64;

export default function ScreenContainer({
    children,
    style,
    ...props
}: ScreenContainerProps) {
    const { width, height } = useWindowDimensions();

    return (
        <View style={styles.background}>
            <View style={styles.pattern}>
                <Image
                    source={BackgroundConfig.pattern}
                    style={styles.pattern}
                    resizeMode="stretch"
                />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View {...props} style={[styles.content, style]}>
                    {children}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#CCFF33',
    },
    pattern: {
        ...StyleSheet.absoluteFill,
        width: '100%',
        height: '100%',

    },
    tile: {
        width: TILE_SIZE,
        height: TILE_SIZE,
    },
    scrollContent: {
        flexGrow: 1,
        alignItems: 'center',
    },
    content: {
        width: '100%',
        maxWidth: 480,
        minHeight: '100%',
        flexGrow: 1,
        justifyContent: 'center',
        padding: 0,
        backgroundColor: '#E5E5E5',
    },
});