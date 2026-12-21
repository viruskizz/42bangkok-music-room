import { createContext, useContext, useEffect, useState } from 'react';
import { AudioManager } from '../audio/AudioManager';

const AudioContext = createContext<AudioManager | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
    const [manager] = useState(() => new AudioManager());

    useEffect(() => {
        void manager.initialize();

        return () => {
            void manager.dispose();
        };
    }, [manager]);

    return (
        <AudioContext.Provider value={manager}>
            {children}
        </AudioContext.Provider>
    );
}

export function useAudio() {
    const context = useContext(AudioContext);

    if (!context) {
        throw new Error('useAudio must be used within AudioProvider');
    }

    return context;
}