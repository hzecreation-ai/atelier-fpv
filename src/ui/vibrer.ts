import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';

/** Vibration courte : le geste est pris en compte. Un téléphone qui ne vibre pas ne gêne rien. */
export const vibrer = () => void impactAsync(ImpactFeedbackStyle.Medium).catch(() => {});
