
import { create } from 'zustand';

export type ToastType = 'default' | 'alert' | 'success'

interface ToastState {
    message: string;
    toastType: ToastType;
    visible: boolean;


    showToast: (message: string, toastType?: ToastType) => void;
    hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
    message: '',
    toastType: 'default',
    visible: false,


    showToast: (message: string, toastType = 'default') =>
        set({
            message,
            toastType,
            visible: true,
        }),

    hideToast: () =>
        set({
            visible: false,
        }),
}));
