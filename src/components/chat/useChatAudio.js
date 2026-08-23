import { useCallback, useEffect, useRef } from "react";
import { debugChat } from "../../utils/chatDebug";

const NOTIFICATION_SOUND_SRC = "/HrVicoNotification_Sound.mp3";

export default function useChatAudio() {
    const soundEnabledRef = useRef(false);
    const audioRef = useRef(null);
    const recentSoundKeysRef = useRef(new Set());
    const broadcastRef = useRef(null);

    const debugAudioState = useCallback((label) => {
        const audio = audioRef.current;
        if (!audio) {
            debugChat(label, { hasAudio: false }, "[CHAT_SOUND]");
            return;
        }
        debugChat(
            label,
            {
                hasAudio: true,
                src: audio?.src || null,
                readyState: audio?.readyState ?? null,
                paused: audio?.paused ?? null,
                muted: audio?.muted ?? null,
                currentTime: audio?.currentTime ?? null,
            },
            "[CHAT_SOUND]",
        );
    }, []);

    const unlockSound = useCallback(
        (reason, { lazy = false } = {}) => {
            debugChat(
                "enableSound() invoked",
                {
                    reason: reason || null,
                    alreadyEnabled: !!soundEnabledRef.current,
                    hasAudio: !!audioRef.current,
                    src: audioRef.current?.src || null,
                    lazy,
                },
                "[CHAT_SOUND]",
            );

            const prevEnabled = !!soundEnabledRef.current;
            if (!lazy) soundEnabledRef.current = true;

            try {
                if (!audioRef.current) {
                    audioRef.current = new Audio(NOTIFICATION_SOUND_SRC);
                    audioRef.current.preload = "auto";
                    debugChat(
                        "enableSound(): audioRef initialized",
                        { src: audioRef.current?.src || null, reason: reason || null },
                        "[CHAT_SOUND]",
                    );
                }
                const audio = audioRef.current;
                debugAudioState("enableSound(): before unlock play()");

                audio.muted = true;
                const maybePromise = audio.play();
                if (maybePromise && typeof maybePromise.then === "function") {
                    maybePromise
                        .then(() => {
                            debugAudioState("enableSound(): unlock play() resolved");
                            audio.pause();
                            audio.currentTime = 0;
                            audio.muted = false;
                            soundEnabledRef.current = true;
                        })
                        .catch((err) => {
                            debugChat(
                                "enableSound(): unlock play() rejected",
                                {
                                    reason: reason || null,
                                    lazy,
                                    name: err?.name || null,
                                    message: err?.message || String(err || ""),
                                },
                                "[CHAT_SOUND]",
                            );
                            console.warn("[CHAT_SOUND] unlock play() rejected", err);
                            audio.muted = false;
                            if (lazy) soundEnabledRef.current = prevEnabled;
                        });
                } else {
                    audio.muted = false;
                    soundEnabledRef.current = true;
                }
            } catch (err) {
                debugChat(
                    "Failed to initialize notification sound",
                    {
                        reason: reason || null,
                        lazy,
                        name: err?.name || null,
                        message: err?.message || String(err || ""),
                    },
                    "[CHAT_SOUND]",
                );
                if (lazy) soundEnabledRef.current = prevEnabled;
            }
        },
        [debugAudioState],
    );

    // Auto-unlock on first user gesture
    useEffect(() => {
        const enableSound = () => {
            unlockSound("user-gesture", { lazy: false });
        };
        window.addEventListener("pointerdown", enableSound, { capture: true, once: true });
        window.addEventListener("keydown", enableSound, { capture: true, once: true });
        return () => {
            window.removeEventListener("pointerdown", enableSound, true);
            window.removeEventListener("keydown", enableSound, true);
        };
    }, [unlockSound]);

    // BroadcastChannel + localStorage fallback for cross-tab sound
    useEffect(() => {
        if (typeof window === "undefined") return;

        const bc =
            "BroadcastChannel" in window ? new BroadcastChannel("hrms-chat") : null;
        broadcastRef.current = bc;

        const onBroadcast = (payload) => {
            const key = payload?.key;
            if (!key) return;

            debugChat(
                "onBroadcast(): received payload",
                { key, soundEnabled: !!soundEnabledRef.current, payload },
                "[CHAT_SOUND]",
            );

            if (recentSoundKeysRef.current.size > 800) {
                recentSoundKeysRef.current.clear();
            }
            if (recentSoundKeysRef.current.has(key)) return;
            recentSoundKeysRef.current.add(key);

            if (!soundEnabledRef.current) return;

            try {
                const audio = audioRef.current || new Audio(NOTIFICATION_SOUND_SRC);
                audioRef.current = audio;
                // Stop any currently playing sound before starting new one
                if (!audio.paused) {
                    audio.pause();
                }
                audio.currentTime = 0;
                if (audio.preload !== "auto") audio.preload = "auto";
                if (audio.readyState === 0 && typeof audio.load === "function") {
                    audio.load();
                }
                debugAudioState("onBroadcast(): before play()");
                const playPromise = audio.play();
                if (playPromise && typeof playPromise.then === "function") {
                    playPromise
                        .then(() => {
                            debugChat("onBroadcast(): play() resolved", null, "[CHAT_SOUND]");
                        })
                        .catch((err) => {
                            debugChat(
                                "onBroadcast(): play() rejected",
                                { name: err?.name || null, message: err?.message || String(err || "") },
                                "[CHAT_SOUND]",
                            );
                            console.warn("[CHAT_SOUND] play() rejected (broadcast)", err);
                        });
                }
            } catch {
                debugChat("Failed to play notification sound", null, "[CHAT_PROVIDER]");
            }
        };

        if (bc) {
            bc.onmessage = (e) => onBroadcast(e?.data);
        }

        const onStorage = (e) => {
            if (e?.key !== "hrms-chat:sound" || !e.newValue) return;
            try {
                const payload = JSON.parse(e.newValue);
                onBroadcast(payload);
            } catch {
                debugChat("Failed to parse storage event data", null, "[CHAT_PROVIDER]");
            }
        };
        window.addEventListener("storage", onStorage);

        return () => {
            window.removeEventListener("storage", onStorage);
            try { bc?.close?.(); } catch {
                debugChat("Failed to close broadcast channel", null, "[CHAT_PROVIDER]");
            }
            if (broadcastRef.current === bc) broadcastRef.current = null;
        };
    }, [debugAudioState]);

    const requestNotificationSound = useCallback((key) => {
        if (!key) return;

        const payload = { key, ts: Date.now() };

        if (recentSoundKeysRef.current.size > 800) {
            recentSoundKeysRef.current.clear();
        }
        if (recentSoundKeysRef.current.has(key)) {
            debugChat(
                "requestNotificationSound(): deduped",
                { key, soundEnabled: !!soundEnabledRef.current },
                "[CHAT_SOUND]",
            );
            return;
        }
        recentSoundKeysRef.current.add(key);

        debugChat(
            "requestNotificationSound(): invoked",
            { key, soundEnabled: !!soundEnabledRef.current, payload },
            "[CHAT_SOUND]",
        );

        try { broadcastRef.current?.postMessage?.(payload); } catch {
            debugChat("Failed to broadcast notification sound", null, "[CHAT_PROVIDER]");
        }

        try { localStorage.setItem("hrms-chat:sound", JSON.stringify(payload)); } catch {
            debugChat("Failed to set notification sound in local storage", null, "[CHAT_PROVIDER]");
        }

        if (!soundEnabledRef.current) {
            debugChat(
                "requestNotificationSound(): sound not enabled yet; skipping local play",
                { key },
                "[CHAT_SOUND]",
            );
            unlockSound("requestNotificationSound():lazy-unlock", { lazy: true });
            return;
        }

        try {
            const audio = audioRef.current || new Audio(NOTIFICATION_SOUND_SRC);
            audioRef.current = audio;
            // Stop any currently playing sound before starting new one
            if (!audio.paused) {
                audio.pause();
            }
            audio.currentTime = 0;
            if (audio.preload !== "auto") audio.preload = "auto";
            if (audio.readyState === 0 && typeof audio.load === "function") {
                audio.load();
            }
            debugAudioState("requestNotificationSound(): before play()");
            const playPromise = audio.play();
            if (playPromise && typeof playPromise.then === "function") {
                playPromise
                    .then(() => {
                        debugChat("requestNotificationSound(): play() resolved", { key }, "[CHAT_SOUND]");
                    })
                    .catch((err) => {
                        debugChat(
                            "requestNotificationSound(): play() rejected",
                            { key, name: err?.name || null, message: err?.message || String(err || "") },
                            "[CHAT_SOUND]",
                        );
                        console.warn("[CHAT_SOUND] play() rejected (local)", err);
                    });
            }
        } catch {
            debugChat("Failed to play notification sound", null, "[CHAT_PROVIDER]");
        }
    }, [debugAudioState, unlockSound]);

    return { unlockSound, requestNotificationSound };
}
