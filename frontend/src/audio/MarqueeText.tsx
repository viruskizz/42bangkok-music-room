import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    StyleSheet,
    Text,
    View,
} from 'react-native';

interface MarqueeTextProps {
    text: string;
}

export default function MarqueeText({ text }: MarqueeTextProps) {
    const translateX = useRef(new Animated.Value(0)).current;

    const [containerWidth, setContainerWidth] = useState(0);
    const [textWidth, setTextWidth] = useState(0);

    const distance = Math.max(0, textWidth - containerWidth);


    console.log({
        containerWidth,
        textWidth,
        distance,
    });

    useEffect(() => {
        translateX.stopAnimation();
        translateX.setValue(0);

        if (distance <= 0) return;

        const duration = (distance / 30) * 1000;

        const animation = Animated.loop(
            Animated.sequence([
                Animated.delay(1000),
                Animated.timing(translateX, {
                    toValue: -distance,
                    duration,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
                Animated.delay(1000),
                Animated.timing(translateX, {
                    toValue: 0,
                    duration,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
            ]),
        );

        animation.start();

        return () => animation.stop();
    }, [distance, text, translateX]);

    return (
        <View
            style={styles.container}
            onLayout={(event) =>
                setContainerWidth(event.nativeEvent.layout.width)
            }
        >
            <Animated.View
                style={{
                    transform: [{ translateX }],
                    alignSelf: 'flex-start',
                    minWidth: 'max-content',
                }}
                onLayout={(event) =>
                    setTextWidth(event.nativeEvent.layout.width)
                }
            >
                <Text numberOfLines={1} style={styles.text}>
                    {text}
                </Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
    },
    text: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});
