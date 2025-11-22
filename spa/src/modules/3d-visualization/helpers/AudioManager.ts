/**
 * Predefined audio file paths
 */
export const AUDIO_FILES = {
    BACKGROUND: {
        PORT_AMBIENT: '/audio/background/port-ambient.mp3',
        OCEAN_WAVES: '/audio/background/ocean-waves.mp3',
    },
    EFFECTS: {
        VESSEL_HORN: '/audio/effects/vessel-horn.mp3',
        CRANE_OPERATION: '/audio/effects/crane-operation.mp3',
        CONTAINER_DROP: '/audio/effects/container-drop.mp3',
    },
};

/**
 * AudioManager - Manages background music and audio effects for the 3D environment
 * Simple audio system with loop support and volume control
 */
export class AudioManager {
    private backgroundMusic: HTMLAudioElement | null = null;
    private isInitialized: boolean = false;
    private isMuted: boolean = true; // Start muted by default
    private backgroundVolume: number = 0.8; // Background music volume (80%)

    // Sound effects system
    private soundEffects: Map<string, HTMLAudioElement> = new Map();
    private effectVolume: number = 0.2; // Sound effects volume (20%)
    private lastVesselHornTime: number = 0;
    private lastCraneOperationTime: number = 0;
    private lastContainerDropTime: number = 0;

    constructor() {
        this.initializeAudio();
        this.initializeSoundEffects();
    }

    private initializeAudio(): void {
        try {
            // Create background music element
            this.backgroundMusic = new Audio();
            this.backgroundMusic.loop = true;
            this.backgroundMusic.volume = this.backgroundVolume;
            this.backgroundMusic.preload = 'auto';

            // Set default background music source (both will be layered)
            this.backgroundMusic.src = AUDIO_FILES.BACKGROUND.PORT_AMBIENT;

            // Create second audio element for ocean waves
            const oceanWaves = new Audio();
            oceanWaves.src = AUDIO_FILES.BACKGROUND.OCEAN_WAVES;
            oceanWaves.loop = true;
            oceanWaves.volume = this.backgroundVolume * 0.3; // Lower volume for ambient layer
            oceanWaves.preload = 'auto';

            // Store both audio elements
            this.soundEffects.set('oceanWaves', oceanWaves);

            // Handle audio loading events
            this.backgroundMusic.addEventListener('canplay', () => {
                console.log('🎵 Port ambient music loaded and ready');
                this.isInitialized = true;
            });

            oceanWaves.addEventListener('canplay', () => {
                console.log('🎵 Ocean waves loaded and ready');
            });

            this.backgroundMusic.addEventListener('error', (e) => {
                console.warn('⚠️ Port ambient music failed to load:', e);
            });

            oceanWaves.addEventListener('error', (e) => {
                console.warn('⚠️ Ocean waves failed to load:', e);
            });

            this.backgroundMusic.addEventListener('ended', () => {
                // Restart the music if it somehow ends (shouldn't happen with loop=true)
                if (!this.isMuted) {
                    this.playBackgroundMusic();
                }
            });

            console.log('🔊 AudioManager initialized with layered audio');
        } catch (error) {
            console.error('❌ Failed to initialize AudioManager:', error);
        }
    }

    /**
     * Play background music (both port ambient and ocean waves)
     */
    public playBackgroundMusic(): void {
        if (!this.backgroundMusic) {
            console.warn('⚠️ Audio not initialized');
            return;
        }

        try {
            this.backgroundMusic.currentTime = 0; // Start from beginning
            this.isMuted = false; // Update state immediately
            
            // Play main background music
            const playPromise = this.backgroundMusic.play();
            
            // Also play ocean waves if available
            const oceanWaves = this.soundEffects.get('oceanWaves');
            if (oceanWaves) {
                oceanWaves.currentTime = 0;
                oceanWaves.play().catch((error) => {
                    console.warn('⚠️ Ocean waves failed to start:', error);
                });
            }

            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        console.log('🎵 Background music and ocean waves started');
                    })
                    .catch((error) => {
                        console.warn('⚠️ Could not play background music (user interaction required):', error);
                        this.isMuted = true; // Revert state on failure
                    });
            }
        } catch (error) {
            console.error('❌ Failed to play background music:', error);
            this.isMuted = true; // Revert state on failure
        }
    }

    /**
     * Stop background music (both layers) and all sound effects
     */
    public stopBackgroundMusic(): void {
        if (this.backgroundMusic) {
            this.backgroundMusic.pause();
            this.backgroundMusic.currentTime = 0;
            this.isMuted = true;
            
            // Also stop ocean waves
            const oceanWaves = this.soundEffects.get('oceanWaves');
            if (oceanWaves) {
                oceanWaves.pause();
                oceanWaves.currentTime = 0;
            }
            
            // Stop all sound effects when ambience is turned off
            this.stopAllSoundEffects();
            
            console.log('🔇 Background music, ocean waves, and all sound effects stopped');
        }
    }

    /**
     * Toggle background music on/off
     */
    public toggleBackgroundMusic(): boolean {
        if (this.isMuted) {
            this.playBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
        return !this.isMuted;
    }

    /**
     * Set background music volume (0.0 to 1.0)
     */
    public setBackgroundVolume(volume: number): void {
        this.backgroundVolume = Math.max(0, Math.min(1, volume));
        if (this.backgroundMusic) {
            this.backgroundMusic.volume = this.backgroundVolume;
        }
        
        // Also update ocean waves volume (slightly lower)
        const oceanWaves = this.soundEffects.get('oceanWaves');
        if (oceanWaves) {
            oceanWaves.volume = this.backgroundVolume * 0.8;
        }
        
        console.log(`🎵 Background volume set to ${Math.round(this.backgroundVolume * 100)}%`);
    }

    /**
     * Set sound effects volume (0.0 to 1.0)
     */
    public setEffectsVolume(volume: number): void {
        this.effectVolume = Math.max(0, Math.min(1, volume));
        // Update all existing sound effects
        this.soundEffects.forEach((audio) => {
            audio.volume = this.effectVolume;
        });
        console.log(`🔊 Effects volume set to ${Math.round(this.effectVolume * 100)}%`);
    }

    /**
     * Set both volumes at once (0.0 to 1.0)
     */
    public setVolume(volume: number): void {
        this.setBackgroundVolume(volume);
        this.setEffectsVolume(volume);
    }

    /**
     * Get current background volume
     */
    public getBackgroundVolume(): number {
        return this.backgroundVolume;
    }

    /**
     * Get current effects volume
     */
    public getEffectsVolume(): number {
        return this.effectVolume;
    }

    /**
     * Get current volume (returns background volume)
     */
    public getVolume(): number {
        return this.backgroundVolume;
    }

    /**
     * Check if music is currently playing
     */
    public isPlaying(): boolean {
        return this.backgroundMusic ? !this.backgroundMusic.paused && !this.isMuted : false;
    }

    /**
     * Pause all audio during refresh operations
     */
    public pauseForRefresh(): void {
        const wasPlaying = this.isPlaying();
        
        if (wasPlaying) {
            this.stopBackgroundMusic();
            // Store previous state to restore later
            (this as any)._wasPlayingBeforeRefresh = true;
        }
        
        // Stop all sound effects
        this.soundEffects.forEach((audio) => {
            if (!audio.paused) {
                audio.pause();
            }
        });
        
        console.log('🔇 Audio paused for refresh operation');
    }

    /**
     * Resume audio after refresh operations
     */
    public resumeAfterRefresh(): void {
        const wasPlaying = (this as any)._wasPlayingBeforeRefresh;
        
        if (wasPlaying) {
            this.playBackgroundMusic();
            delete (this as any)._wasPlayingBeforeRefresh;
        }
        
        console.log('🎵 Audio resumed after refresh operation');
    }

    /**
     * Initialize sound effects
     */
    private initializeSoundEffects(): void {
        const effectPaths = [
            { key: 'vesselHorn', path: AUDIO_FILES.EFFECTS.VESSEL_HORN },
            { key: 'craneOperation', path: AUDIO_FILES.EFFECTS.CRANE_OPERATION },
            // { key: 'containerDrop', path: AUDIO_FILES.EFFECTS.CONTAINER_DROP },
        ];

        effectPaths.forEach(({ key, path }) => {
            try {
                const audio = new Audio();
                audio.src = path;
                audio.volume = this.effectVolume;
                audio.preload = 'auto';

                audio.addEventListener('error', () => {
                    console.warn(`⚠️ Sound effect '${key}' failed to load from: ${path}`);
                });

                this.soundEffects.set(key, audio);
            } catch (error) {
                console.warn(`⚠️ Failed to initialize sound effect '${key}':`, error);
            }
        });

        console.log('🔊 Sound effects initialized');
    }

    /**
     * Play sound effect with cooldown
     */
    private playSoundEffect(effectKey: string, cooldownMs: number = 1000): void {
        if (this.isMuted) return;

        const now = Date.now();
        const lastPlayTime = this.getLastPlayTime(effectKey);

        if (now - lastPlayTime < cooldownMs) return; // Cooldown not elapsed

        const audio = this.soundEffects.get(effectKey);
        if (!audio) return;

        try {
            audio.currentTime = 0;
            const playPromise = audio.play();

            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        console.log(`🔊 Playing sound effect: ${effectKey}`);
                        this.setLastPlayTime(effectKey, now);
                    })
                    .catch((error) => {
                        console.warn(`⚠️ Could not play sound effect '${effectKey}':`, error);
                    });
            }
        } catch (error) {
            console.warn(`❌ Failed to play sound effect '${effectKey}':`, error);
        }
    }

    /**
     * Get last play time for an effect
     */
    private getLastPlayTime(effectKey: string): number {
        switch (effectKey) {
            case 'vesselHorn': return this.lastVesselHornTime;
            case 'craneOperation': return this.lastCraneOperationTime;
            case 'containerDrop': return this.lastContainerDropTime;
            default: return 0;
        }
    }

    /**
     * Set last play time for an effect
     */
    private setLastPlayTime(effectKey: string, time: number): void {
        switch (effectKey) {
            case 'vesselHorn': this.lastVesselHornTime = time; break;
            case 'craneOperation': this.lastCraneOperationTime = time; break;
            case 'containerDrop': this.lastContainerDropTime = time; break;
        }
    }

    /**
     * Play vessel horn sound (cooldown: 8-15 seconds)
     */
    public playVesselHorn(): void {
        const cooldown = 8000 + Math.random() * 7000; // 8-15 seconds
        this.playSoundEffect('vesselHorn', cooldown);
    }

    /**
     * Play crane operation sound (cooldown: 5-10 seconds)
     */
    public playCraneOperation(): void {
        const cooldown = 5000 + Math.random() * 5000; // 5-10 seconds
        this.playSoundEffect('craneOperation', cooldown);
    }

    /**
     * Play container drop sound (very rare, cooldown: 20-40 seconds)
     */
    public playContainerDrop(): void {
        const cooldown = 20000 + Math.random() * 20000; // 20-40 seconds
        this.playSoundEffect('containerDrop', cooldown);
    }

    /**
     * Update sound effects based on scene objects (call this from animation loop)
     */
    public updateSoundEffects(vessels: any[], fixedResources: any[] = []): void {
        // If audio is muted, stop all sound effects and return
        if (this.isMuted) {
            this.stopAllSoundEffects();
            return;
        }

        // Play vessel sounds if vessels are present
        if (vessels.length > 0) {
            // Vessel horn - random chance every frame
            if (Math.random() < 0.0003) { // ~0.03% chance per frame (60fps = ~1 horn per 5-6 seconds)
                this.playVesselHorn();
            }

            // Crane operation - random chance every frame when vessels AND fixed resources are present
            if (fixedResources.length > 0 && Math.random() < 0.0005) { // ~0.05% chance per frame
                this.playCraneOperation();
            }
        } else {
            // No vessels present - stop any playing sound effects
            this.stopAllSoundEffects();
        }

        /* Container drop - very rare, only if storage areas are present
        if (storageAreas.length > 0 && Math.random() < 0.0001) { // ~0.01% chance per frame
          this.playContainerDrop();
        }
        */
    }

    /**
     * Stop all currently playing sound effects
     */
    public stopAllSoundEffects(): void {
        const effectsToStop = ['vesselHorn', 'craneOperation', 'containerDrop'];
        
        effectsToStop.forEach(effectKey => {
            const audio = this.soundEffects.get(effectKey);
            if (audio && !audio.paused) {
                audio.pause();
                audio.currentTime = 0;
                console.log(`🔇 Stopped sound effect: ${effectKey}`);
            }
        });
    }

    /**
     * Get music status info
     */
    public getStatus(): {
        isPlaying: boolean;
        isMuted: boolean;
        backgroundVolume: number;
        effectVolume: number;
        isInitialized: boolean;
        oceanWavesPlaying: boolean;
    } {
        const oceanWaves = this.soundEffects.get('oceanWaves');
        return {
            isPlaying: this.isPlaying(),
            isMuted: this.isMuted,
            backgroundVolume: this.backgroundVolume,
            effectVolume: this.effectVolume,
            isInitialized: this.isInitialized,
            oceanWavesPlaying: oceanWaves ? !oceanWaves.paused : false,
        };
    }

    /**
     * Cleanup audio resources
     */
    public dispose(): void {
        if (this.backgroundMusic) {
            this.backgroundMusic.pause();
            this.backgroundMusic.src = '';
            this.backgroundMusic.removeEventListener('canplay', () => { });
            this.backgroundMusic.removeEventListener('error', () => { });
            this.backgroundMusic.removeEventListener('ended', () => { });
            this.backgroundMusic = null;
        }

        // Cleanup sound effects
        this.soundEffects.forEach((audio) => {
            audio.pause();
            audio.src = '';
        });
        this.soundEffects.clear();

        console.log('🗑️ AudioManager disposed');
    }
}

// Singleton instance
export const audioManager = new AudioManager();

export default audioManager;