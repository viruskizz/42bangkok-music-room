// components/AppButton.tsx

import { Pressable, PressableProps, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";

type AppButtonProps = PressableProps & {
    title: string;
    onPress: () => void;
    style?: StyleProp<ViewStyle>;
};

export default function AppButton({ title, onPress, style, ...props }: AppButtonProps) {
    return (

        <Pressable style={[styles.button, style]} onPress={onPress}
            {...props}>
            <Text style={styles.text}>{title}</Text>
        </Pressable>
    );
}


const styles = StyleSheet.create({
    button: {
        backgroundColor: '#e81f1f',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    text: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});