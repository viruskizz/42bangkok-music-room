import type { ToastType } from '@/stores/toastStore';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
    message: string;
    toastType: ToastType;
    visible: boolean;
    onHide: () => void;
};

const colors: Record<ToastType, string> = {
    default: '#333333',
    success: '#238636',
    alert: '#D93025',
};

export default function Toast({
    message,
    toastType,
    visible,
    onHide,
}: Props) {
    useEffect(() => {
        if (!visible) return;

        const timer = setTimeout(onHide, 3000);
        return () => clearTimeout(timer);
    }, [visible, message, onHide]);

    if (!visible) return null;

    console.log("toastType:", toastType)

    console.log('colors!', colors[toastType])

    return (
        <View style={[
            styles.container,
            { backgroundColor: colors[toastType] },
        ]}>
            <Text style={styles.text}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 40,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        elevation: 5,
        zIndex: 999,
    },
    text: {
        color: '#fff',
        fontSize: 14,
    },
});