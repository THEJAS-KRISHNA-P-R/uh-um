export interface BrowserSupport {
    camera: boolean;
    speechRecognition: boolean;
    pictureInPicture: boolean;
    webGL: boolean;
}
export function checkBrowserSupport(): BrowserSupport {
    const camera = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    const speechRecognition = !!(
        window.SpeechRecognition ||
        window.webkitSpeechRecognition
    );

    const pictureInPicture = 'documentPictureInPicture' in window;

    let webGL = false;
    try {
        const canvas = document.createElement('canvas');
        webGL = !!(
            canvas.getContext('webgl') ||
            canvas.getContext('experimental-webgl')
        );
    } catch {
        webGL = false;
    }

    return {
        camera,
        speechRecognition,
        pictureInPicture,
        webGL,
    };
}
export function getSpeechRecognitionConstructor(): (new () => SpeechRecognition) | null {
    if (window.SpeechRecognition) {
        return window.SpeechRecognition;
    }
    if (window.webkitSpeechRecognition) {
        return window.webkitSpeechRecognition;
    }
    return null;
}
export function getUnsupportedFeatures(): string[] {
    const support = checkBrowserSupport();
    const unsupported: string[] = [];

    if (!support.camera) unsupported.push('Camera access');
    if (!support.webGL) unsupported.push('WebGL (required for AI processing)');

    return unsupported;
}
