import { StyleProp, StyleSheet, TextInput, TextInputProps, TextStyle } from 'react-native';


type AppTextInputProps = TextInputProps & {
    style?: StyleProp<TextStyle>;
};

export default function AppTextInput({ style, ...props }: AppTextInputProps) {
    return (
        <TextInput
            style={[styles.input, style]}
            {...props}
        />
    )
}

const styles = StyleSheet.create({
    input: {
        width: '100%',
        maxWidth: 320,
        height: 48,
        borderWidth: 1,
        borderColor: '#555',
        borderRadius: 8,
        paddingHorizontal: 12,
    },
});