import { translationLanguages } from "../translation/browserTranslator";
import {
  appSettings,
  type AppSettings,
  type RecordingExportFormat,
  type MoonshineModelId,
  type SentencePlaybackMode,
  type TranscriptionModelId,
  type TtsProvider,
  type VadMode,
  type WasmTranscriptionModelId,
  type WasmWhisperModelId
} from "./settings";
import {
  clonePageStyle,
  decodePageStyle,
  defaultPageStyle,
  encodePageStyle,
  type PageStyleSettings
} from "./pageStyle";
import { getTypefaceAssFamily } from "./typefaces";

export type RuntimeTtsSettings = AppSettings["tts"] & {
  enabled: boolean;
  selectedVoiceId: string;
};

export type RuntimeSettings = Omit<AppSettings, "tts"> & {
  translation: { sourceLanguage: string; targetLanguage: string };
  microphone: {
    deviceId: string;
    echoCancellation: boolean;
    noiseSuppression: boolean;
    autoGainControl: boolean;
  };
  pageStyle: PageStyleSettings;
  recording: {
    shouldRecordToOpfs: boolean;
  };
  tts: RuntimeTtsSettings;
};

type SelectOption<T extends string = string> = {
  label: string;
  value: T;
};

export type TranscriptionModelOption = {
  value: TranscriptionModelId;
  label: string;
  repo: string;
  parameters: string;
  downloadSizeBytes?: number;
  languageSupport: "English only" | "Multilingual";
  runtime: "WebGPU ONNX" | "WASM GGML" | "Moonshine WASM" | "WebGPU / WASM ONNX";
  timestampSupport: "Word timestamps" | "Segment timestamps";
  summary: string;
  whyChoose: string;
  caution?: string;
};

export type SettingsOption =
  | {
      key: string;
      section: "microphone" | "activity" | "recording" | "speech" | "transcript";
      label: string;
      kind: "checkbox";
      getValue: (settings: RuntimeSettings) => boolean;
      setValue: (settings: RuntimeSettings, value: boolean) => RuntimeSettings;
    }
  | {
      key: string;
      section: "microphone" | "activity" | "recording" | "speech" | "transcript";
      label: string;
      kind: "number" | "slider";
      min: number;
      max: number;
      step: number;
      valueLabel?: (value: number) => string;
      getValue: (settings: RuntimeSettings) => number;
      setValue: (settings: RuntimeSettings, value: number) => RuntimeSettings;
    }
  | {
      key: string;
      section: "microphone" | "activity" | "recording" | "speech" | "transcript";
      label: string;
      kind: "select";
      options: SelectOption[];
      getValue: (settings: RuntimeSettings) => string;
      setValue: (settings: RuntimeSettings, value: string) => RuntimeSettings;
    };

export const defaultRuntimeSettings: RuntimeSettings = {
  ...appSettings,
  translation: { sourceLanguage: "en", targetLanguage: "fr" },
  audio: { ...appSettings.audio },
  transcription: { ...appSettings.transcription },
  vad: {
    ...appSettings.vad,
    adaptiveRms: { ...appSettings.vad.adaptiveRms },
    fixedRms: { ...appSettings.vad.fixedRms },
    rmsZcr: { ...appSettings.vad.rmsZcr },
    silero: { ...appSettings.vad.silero },
    ml: {
      ...appSettings.vad.ml,
      speechLabels: [...appSettings.vad.ml.speechLabels]
    }
  },
  waveform: { ...appSettings.waveform },
  transcript: { ...appSettings.transcript },
  subtitles: { ...appSettings.subtitles },
  microphone: {
    deviceId: "",
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
  },
  pageStyle: clonePageStyle(defaultPageStyle),
  recording: {
    shouldRecordToOpfs: true
  },
  tts: {
    ...appSettings.tts,
    woof: { ...appSettings.tts.woof, voices: appSettings.tts.woof.voices.map((voice) => ({ ...voice })) },
    supertonic: {
      ...appSettings.tts.supertonic,
      voices: appSettings.tts.supertonic.voices.map((voice) => ({ ...voice }))
    },
    enabled: appSettings.tts.enabledByDefault,
    selectedVoiceId: appSettings.tts.supertonic.defaultVoiceId
  }
};

export const vadModeOptions: SelectOption<VadMode>[] = [
  { value: "adaptive-rms", label: "Adaptive RMS" },
  { value: "fixed-rms", label: "Fixed RMS" },
  { value: "rms-zcr", label: "RMS + zero crossings" },
  { value: "silero-vad", label: "Silero VAD" },
  { value: "transformers-audio-classification", label: "Transformers audio classifier" }
];

export const ttsProviderOptions: SelectOption<TtsProvider>[] = [
  { value: "web-speech", label: "Browser voices" },
  { value: "woof", label: "Underdog Woof (41 MB)" },
  { value: "supertonic-web", label: "Supertonic (398 MB, WebGPU)" }
];

export const sentencePlaybackModeOptions: SelectOption<SentencePlaybackMode>[] = [
  { value: "tts", label: "Use TTS" },
  { value: "source-audio", label: "Use original audio" }
];

export const recordingExportFormatOptions: SelectOption<RecordingExportFormat>[] = [
  { value: "native", label: "Native browser recording" },
  { value: "ogg-vorbis", label: "Ogg Vorbis" },
  { value: "ogg-opus", label: "Ogg Opus" },
  { value: "mp3", label: "MP3" },
  { value: "flac", label: "FLAC" },
  { value: "wav", label: "WAV" }
];

export const transcriptionModelOptions: TranscriptionModelOption[] = [
  ...createMoonshineModelOptions(),
  {
    value: "onnx-community/whisper-tiny.en_timestamped",
    label: "Whisper Tiny Timestamped",
    repo: "onnx-community/whisper-tiny.en_timestamped",
    parameters: "39M params",
    languageSupport: "English only",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Smallest English-only Whisper export that keeps word timestamps available.",
    whyChoose: "Choose this when first-run download size and startup speed matter most, and you still need timestamped English transcription.",
    caution: "Lowest accuracy of the English-only choices, so short words, names, and noisy microphone audio are more likely to be wrong."
  },
  {
    value: "onnx-community/whisper-base.en_timestamped",
    label: "Whisper Base Timestamped",
    repo: "onnx-community/whisper-base.en_timestamped",
    parameters: "74M params",
    languageSupport: "English only",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Light English-only timestamped model with a useful quality step up from Tiny.",
    whyChoose: "Choose this when Tiny is too weak but you still want a relatively small browser download with word timing support.",
    caution: "Still a compact model, so accuracy can trail Small and Medium on difficult microphone recordings."
  },
  {
    value: "onnx-community/whisper-small.en_timestamped",
    label: "Whisper Small Timestamped",
    repo: "onnx-community/whisper-small.en_timestamped",
    parameters: "244M params",
    languageSupport: "English only",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Default English-only timestamped model with a strong accuracy and size balance.",
    whyChoose: "Choose this for normal English transcription when you want better quality than Base without the much heavier Medium download."
  },
  {
    value: "onnx-community/whisper-medium.en_timestamped",
    label: "Whisper Medium Timestamped",
    repo: "onnx-community/whisper-medium.en_timestamped",
    parameters: "769M params",
    languageSupport: "English only",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Largest English-only timestamped checkpoint exposed by the app.",
    whyChoose: "Choose this when English accuracy matters more than startup time and your machine can handle a very heavy browser model.",
    caution: "Expect a very large first download and much higher memory use than Small."
  },
  {
    value: "onnx-community/whisper-tiny_timestamped",
    label: "Whisper Tiny Timestamped",
    repo: "onnx-community/whisper-tiny_timestamped",
    parameters: "39M params",
    languageSupport: "Multilingual",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Smallest multilingual Whisper export that keeps word timestamps available.",
    whyChoose: "Choose this when you need language auto-detection or non-English speech in the lightest timestamped model.",
    caution: "Accuracy is the weakest multilingual option, especially for noisy audio or uncommon words."
  },
  {
    value: "onnx-community/whisper-base_timestamped",
    label: "Whisper Base Timestamped",
    repo: "onnx-community/whisper-base_timestamped",
    parameters: "74M params",
    languageSupport: "Multilingual",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Compact multilingual timestamped model with a safer quality floor than Tiny.",
    whyChoose: "Choose this when you need multiple spoken languages but want to avoid the larger Small and Medium downloads."
  },
  {
    value: "onnx-community/whisper-small_timestamped",
    label: "Whisper Small Timestamped",
    repo: "onnx-community/whisper-small_timestamped",
    parameters: "244M params",
    languageSupport: "Multilingual",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Stronger multilingual timestamped model that is still much smaller than Medium.",
    whyChoose: "Choose this when multilingual accuracy matters and you can afford a noticeably bigger first-run download than Base."
  },
  {
    value: "onnx-community/whisper-medium_timestamped",
    label: "Whisper Medium Timestamped",
    repo: "onnx-community/whisper-medium_timestamped",
    parameters: "769M params",
    languageSupport: "Multilingual",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Large multilingual timestamped checkpoint for the best classic Whisper quality in this picker.",
    whyChoose: "Choose this when multilingual accuracy is the priority and your browser/GPU memory can handle a heavy model.",
    caution: "This is a large download with high memory pressure; Small is safer on lower-end machines."
  },
  {
    value: "onnx-community/whisper-large-v3-turbo_timestamped",
    label: "Whisper Large v3 Turbo Timestamped",
    repo: "onnx-community/whisper-large-v3-turbo_timestamped",
    parameters: "809M params",
    languageSupport: "Multilingual",
    runtime: "WebGPU ONNX",
    timestampSupport: "Word timestamps",
    summary: "Turbo large-v3 timestamped export for high-quality multilingual transcription with fewer decoder layers than full Large.",
    whyChoose: "Choose this when you want the strongest modern multilingual option in the picker and can tolerate the largest download.",
    caution: "Heaviest selectable option; if model loading fails on your device, use Small or Medium timestamped instead."
  },
  {
    value: "onnx-community/parakeet-ctc-0.6b-ONNX",
    label: "Parakeet CTC 0.6B",
    repo: "onnx-community/parakeet-ctc-0.6b-ONNX",
    parameters: "600M params · int8",
    downloadSizeBytes: 612281932,
    languageSupport: "English only",
    runtime: "WebGPU ONNX",
    timestampSupport: "Segment timestamps",
    summary: "NVIDIA Parakeet CTC for on-device English speech recognition.",
    whyChoose: "Choose this for an alternative to Whisper with non-autoregressive decoding.",
    caution: "Large download. Timing covers each audio chunk; individual words are not aligned. CC BY 4.0 model by NVIDIA."
  },
  {
    value: "nemotron:streaming-0.6b-int4",
    label: "Nemotron 3.5 ASR 0.6B",
    repo: "onnx-community/nemotron-3.5-asr-streaming-0.6b-onnx-int4",
    parameters: "600M params · int4",
    downloadSizeBytes: 791032783,
    languageSupport: "English only",
    runtime: "WebGPU / WASM ONNX",
    timestampSupport: "Segment timestamps",
    summary: "NVIDIA Nemotron 3.5 streaming ASR, configured for English transcription.",
    whyChoose: "Choose this for a quantized alternative with a cache-aware streaming encoder.",
    caution: "Large first download and high memory use. Audio chunks are decoded independently; timing covers chunks, not aligned words. NVIDIA Open Model License."
  },
  ...createWasmModelOptions()
];

function createWasmModelOptions(): TranscriptionModelOption[] {
  const models: Array<{
    id: WasmWhisperModelId;
    name: string;
    sizeMb: number;
    languageSupport: TranscriptionModelOption["languageSupport"];
    quantized: boolean;
  }> = [
    { id: "tiny.en", name: "Tiny English", sizeMb: 75, languageSupport: "English only", quantized: false },
    { id: "tiny", name: "Tiny Multilingual", sizeMb: 75, languageSupport: "Multilingual", quantized: false },
    { id: "base.en", name: "Base English", sizeMb: 142, languageSupport: "English only", quantized: false },
    { id: "base", name: "Base Multilingual", sizeMb: 142, languageSupport: "Multilingual", quantized: false },
    { id: "small.en", name: "Small English", sizeMb: 466, languageSupport: "English only", quantized: false },
    { id: "small", name: "Small Multilingual", sizeMb: 466, languageSupport: "Multilingual", quantized: false },
    { id: "tiny.en-q5_1", name: "Tiny English Q5_1", sizeMb: 31, languageSupport: "English only", quantized: true },
    { id: "tiny-q5_1", name: "Tiny Multilingual Q5_1", sizeMb: 31, languageSupport: "Multilingual", quantized: true },
    { id: "base.en-q5_1", name: "Base English Q5_1", sizeMb: 57, languageSupport: "English only", quantized: true },
    { id: "base-q5_1", name: "Base Multilingual Q5_1", sizeMb: 57, languageSupport: "Multilingual", quantized: true },
    { id: "small.en-q5_1", name: "Small English Q5_1", sizeMb: 182, languageSupport: "English only", quantized: true },
    { id: "small-q5_1", name: "Small Multilingual Q5_1", sizeMb: 182, languageSupport: "Multilingual", quantized: true },
    { id: "medium.en-q5_0", name: "Medium English Q5_0", sizeMb: 515, languageSupport: "English only", quantized: true },
    { id: "medium-q5_0", name: "Medium Multilingual Q5_0", sizeMb: 515, languageSupport: "Multilingual", quantized: true },
    { id: "large-q5_0", name: "Large Multilingual Q5_0", sizeMb: 1030, languageSupport: "Multilingual", quantized: true }
  ];

  return models.map((model) => ({
    value: `wasm:${model.id}` as WasmTranscriptionModelId,
    label: `Whisper WASM ${model.name}`,
    repo: `ggerganov/whisper.cpp ggml-${model.id}.bin`,
    parameters: `~${model.sizeMb} MB${model.quantized ? " quantized GGML" : " GGML"}`,
    downloadSizeBytes: model.sizeMb * 1024 * 1024,
    languageSupport: model.languageSupport,
    runtime: "WASM GGML",
    timestampSupport: "Segment timestamps",
    summary: `${model.name} running through whisper.cpp WASM with timestamped segments.`,
    whyChoose: model.quantized
      ? "Choose this when you want a much smaller download and broad browser compatibility, accepting lower accuracy than the full-size model."
      : "Choose this when you want the whisper.cpp WASM runtime and timestamped segment output instead of the WebGPU ONNX word-timestamp path.",
    caution: "WASM models provide segment start/end timestamps, not the ONNX word-level chunks used for per-word highlighting."
  }));
}

function createMoonshineModelOptions(): TranscriptionModelOption[] {
  const models: Array<{
    value: MoonshineModelId;
    name: string;
    parameters: string;
    summary: string;
    caution?: string;
  }> = [
    {
      value: "moonshine:tiny-streaming-en",
      name: "Tiny Streaming English",
      parameters: "34M params",
      summary: "Lowest-latency Moonshine streaming model for live English speech.",
      caution: "Fastest option, but less accurate than Small and Medium Streaming."
    },
    {
      value: "moonshine:small-streaming-en",
      name: "Small Streaming English (Default)",
      parameters: "123M params",
      summary: "Default live-speech model, balancing Moonshine's streaming latency and accuracy.",
    },
    {
      value: "moonshine:medium-streaming-en",
      name: "Medium Streaming English",
      parameters: "245M params",
      summary: "Moonshine's highest-accuracy English streaming model.",
      caution: "Largest Moonshine download and the highest memory use of the streaming choices."
    }
  ];

  return models.map((model) => ({
    value: model.value,
    label: `Moonshine ${model.name}`,
    repo: "moonshine-ai/moonshine",
    parameters: model.parameters,
    languageSupport: "English only" as const,
    runtime: "Moonshine WASM" as const,
    timestampSupport: "Word timestamps" as const,
    summary: model.summary,
    whyChoose: "Choose Moonshine for responsive live talk: its streaming models cache prior audio work and avoid Whisper's fixed 30-second input window.",
    caution: model.caution
  }));
}

export function getTranscriptionModelOption(modelId: TranscriptionModelId) {
  return transcriptionModelOptions.find((option) => option.value === modelId) ?? null;
}

export const settingsOptions: SettingsOption[] = [
  {
    key: "translationSource", section: "transcript", label: "Transcript language", kind: "select",
    options: translationLanguages,
    getValue: (settings) => settings.translation.sourceLanguage,
    setValue: (settings, value) => ({ ...settings, translation: { ...settings.translation, sourceLanguage: value } })
  },
  {
    key: "translationTarget", section: "transcript", label: "Translate into", kind: "select",
    options: translationLanguages,
    getValue: (settings) => settings.translation.targetLanguage,
    setValue: (settings, value) => ({ ...settings, translation: { ...settings.translation, targetLanguage: value } })
  },
  {
    key: "echoCancellation",
    section: "microphone",
    label: "Echo cancellation",
    kind: "checkbox",
    getValue: (settings) => settings.microphone.echoCancellation,
    setValue: (settings, value) => ({
      ...settings,
      microphone: { ...settings.microphone, echoCancellation: value }
    })
  },
  {
    key: "noiseSuppression",
    section: "microphone",
    label: "Noise suppression",
    kind: "checkbox",
    getValue: (settings) => settings.microphone.noiseSuppression,
    setValue: (settings, value) => ({
      ...settings,
      microphone: { ...settings.microphone, noiseSuppression: value }
    })
  },
  {
    key: "autoGainControl",
    section: "microphone",
    label: "Auto gain control",
    kind: "checkbox",
    getValue: (settings) => settings.microphone.autoGainControl,
    setValue: (settings, value) => ({
      ...settings,
      microphone: { ...settings.microphone, autoGainControl: value }
    })
  },
  {
    key: "activityDetection",
    section: "activity",
    label: "Use activity detection",
    kind: "checkbox",
    getValue: (settings) => settings.vad.enabled,
    setValue: (settings, value) => ({
      ...settings,
      vad: { ...settings.vad, enabled: value }
    })
  },
  {
    key: "vad",
    section: "activity",
    label: "Detection method",
    kind: "select",
    options: vadModeOptions,
    getValue: (settings) => settings.vad.mode,
    setValue: (settings, value) => ({
      ...settings,
      vad: { ...settings.vad, mode: value as VadMode }
    })
  },
  {
    key: "adaptiveSilence",
    section: "activity",
    label: "Adaptive silence floor",
    kind: "slider",
    min: 0.001,
    max: 0.08,
    step: 0.001,
    valueLabel: formatRmsValue,
    getValue: (settings) => settings.vad.adaptiveRms.minRms,
    setValue: (settings, value) => ({
      ...settings,
      vad: {
        ...settings.vad,
        adaptiveRms: { ...settings.vad.adaptiveRms, minRms: value }
      }
    })
  },
  {
    key: "fixedSilence",
    section: "activity",
    label: "Fixed silence point",
    kind: "slider",
    min: 0.001,
    max: 0.08,
    step: 0.001,
    valueLabel: formatRmsValue,
    getValue: (settings) => settings.vad.fixedRms.threshold,
    setValue: (settings, value) => ({
      ...settings,
      vad: {
        ...settings.vad,
        fixedRms: { ...settings.vad.fixedRms, threshold: value }
      }
    })
  },
  {
    key: "zcrSilence",
    section: "activity",
    label: "RMS+ZCR silence point",
    kind: "slider",
    min: 0.001,
    max: 0.08,
    step: 0.001,
    valueLabel: formatRmsValue,
    getValue: (settings) => settings.vad.rmsZcr.minRms,
    setValue: (settings, value) => ({
      ...settings,
      vad: {
        ...settings.vad,
        rmsZcr: { ...settings.vad.rmsZcr, minRms: value }
      }
    })
  },
  {
    key: "sileroSpeechThreshold",
    section: "activity",
    label: "Silero speech confidence",
    kind: "slider",
    min: 0.05,
    max: 0.95,
    step: 0.05,
    valueLabel: (value) => `${Math.round(value * 100)}%`,
    getValue: (settings) => settings.vad.silero.threshold,
    setValue: (settings, value) => ({
      ...settings,
      vad: {
        ...settings.vad,
        silero: { ...settings.vad.silero, threshold: value }
      }
    })
  },
  {
    key: "mlSpeechThreshold",
    section: "activity",
    label: "ML speech confidence",
    kind: "slider",
    min: 0.05,
    max: 0.95,
    step: 0.05,
    valueLabel: (value) => `${Math.round(value * 100)}%`,
    getValue: (settings) => settings.vad.ml.threshold,
    setValue: (settings, value) => ({
      ...settings,
      vad: {
        ...settings.vad,
        ml: { ...settings.vad.ml, threshold: value }
      }
    })
  },
  {
    key: "minSpeech",
    section: "activity",
    label: "Minimum speech (ms)",
    kind: "number",
    min: 0,
    max: 2000,
    step: 10,
    getValue: (settings) => settings.vad.minSpeechMs,
    setValue: (settings, value) => ({
      ...settings,
      vad: { ...settings.vad, minSpeechMs: value }
    })
  },
  {
    key: "paragraphSilence",
    section: "activity",
    label: "Paragraph silence (ms)",
    kind: "number",
    min: 100,
    max: 5000,
    step: 50,
    getValue: (settings) => settings.vad.paragraphSilenceMs,
    setValue: (settings, value) => ({
      ...settings,
      vad: { ...settings.vad, paragraphSilenceMs: value }
    })
  },
  {
    key: "partSilence",
    section: "activity",
    label: "Part silence (ms)",
    kind: "number",
    min: 100,
    max: 5000,
    step: 50,
    getValue: (settings) => settings.vad.partSilenceMs,
    setValue: (settings, value) => ({
      ...settings,
      vad: { ...settings.vad, partSilenceMs: value }
    })
  },
  {
    key: "recordOpfs",
    section: "recording",
    label: "Record to OPFS",
    kind: "checkbox",
    getValue: (settings) => settings.recording.shouldRecordToOpfs,
    setValue: (settings, value) => ({
      ...settings,
      recording: { ...settings.recording, shouldRecordToOpfs: value }
    })
  },
  {
    key: "opfsChunk",
    section: "recording",
    label: "OPFS chunk (ms)",
    kind: "select",
    options: [
      { value: "1000", label: "1 second" },
      { value: "2000", label: "2 seconds" },
      { value: "5000", label: "5 seconds" }
    ],
    getValue: (settings) => String(settings.audio.opfsChunkMs),
    setValue: (settings, value) => ({
      ...settings,
      audio: { ...settings.audio, opfsChunkMs: Number(value) }
    })
  },
  {
    key: "recordingFormat",
    section: "recording",
    label: "Saved recording format",
    kind: "select",
    options: recordingExportFormatOptions,
    getValue: (settings) => settings.audio.recordingExportFormat,
    setValue: (settings, value) => ({
      ...settings,
      audio: { ...settings.audio, recordingExportFormat: value as RecordingExportFormat }
    })
  },
  {
    key: "transcriptionModel",
    section: "recording",
    label: "Transcription model",
    kind: "select",
    options: transcriptionModelOptions.map(({ value, label, languageSupport, runtime, timestampSupport }) => ({
      value,
      label: `${label} (${languageSupport}, ${runtime}, ${timestampSupport})`
    })),
    getValue: (settings) => settings.transcription.modelId,
    setValue: (settings, value) => ({
      ...settings,
      transcription: {
        ...settings.transcription,
        modelId: value as TranscriptionModelId,
        // Leave generation prompts unset so multilingual checkpoints can auto-detect language.
        isMultilingual: false,
        language: "en",
        task: "transcribe"
      }
    })
  },
  {
    key: "transcriptionChunk",
    section: "recording",
    label: "Transcription chunk (ms)",
    kind: "number",
    min: 1000,
    max: 15000,
    step: 250,
    getValue: (settings) => settings.audio.transcriptionChunkMs,
    setValue: (settings, value) => ({
      ...settings,
      audio: { ...settings.audio, transcriptionChunkMs: value }
    })
  },
  {
    key: "overlap",
    section: "recording",
    label: "Overlap (ms)",
    kind: "number",
    min: 0,
    max: 3000,
    step: 50,
    getValue: (settings) => settings.audio.overlapMs,
    setValue: (settings, value) => ({
      ...settings,
      audio: { ...settings.audio, overlapMs: value }
    })
  },
  {
    key: "transcriptScrollSpeed",
    section: "transcript",
    label: "Transcript scroll speed",
    kind: "slider",
    min: 1,
    max: 10,
    step: 1,
    valueLabel: (value) => `${Math.round(value)}/10`,
    getValue: (settings) => settings.transcript.autoScrollSpeed,
    setValue: (settings, value) => ({
      ...settings,
      transcript: { ...settings.transcript, autoScrollSpeed: value }
    })
  },
  {
    key: "subtitleOverlay",
    section: "speech",
    label: "Show large subtitles over the transcript during playback",
    kind: "checkbox",
    getValue: (settings) => settings.subtitles.overlayEnabled,
    setValue: (settings, value) => ({
      ...settings,
      subtitles: { ...settings.subtitles, overlayEnabled: value }
    })
  },
  {
    key: "speech",
    section: "speech",
    label: "Read subtitles aloud",
    kind: "checkbox",
    getValue: (settings) => settings.tts.enabled,
    setValue: (settings, value) => ({
      ...settings,
      tts: { ...settings.tts, enabled: value }
    })
  },
  {
    key: "voiceEngine",
    section: "speech",
    label: "Voice engine",
    kind: "select",
    options: ttsProviderOptions,
    getValue: (settings) => settings.tts.provider,
    setValue: (settings, value) => ({
      ...settings,
      tts: { ...settings.tts, provider: value as TtsProvider }
    })
  },
  {
    key: "sentencePlaybackMode",
    section: "speech",
    label: "Sentence buttons",
    kind: "select",
    options: sentencePlaybackModeOptions,
    getValue: (settings) => settings.tts.sentencePlaybackMode,
    setValue: (settings, value) => ({
      ...settings,
      tts: { ...settings.tts, sentencePlaybackMode: value as SentencePlaybackMode }
    })
  },
  {
    key: "speechRate",
    section: "speech",
    label: "Speech rate",
    kind: "number",
    min: 0.5,
    max: 2,
    step: 0.05,
    getValue: (settings) => settings.tts.rate,
    setValue: (settings, value) => ({
      ...settings,
      tts: { ...settings.tts, rate: value }
    })
  },
  {
    key: "speechPitch",
    section: "speech",
    label: "Speech pitch",
    kind: "number",
    min: 0,
    max: 2,
    step: 0.05,
    getValue: (settings) => settings.tts.pitch,
    setValue: (settings, value) => ({
      ...settings,
      tts: { ...settings.tts, pitch: value }
    })
  },
  {
    key: "speechVolume",
    section: "speech",
    label: "Playback volume",
    kind: "slider",
    min: 0,
    max: 1,
    step: 0.05,
    valueLabel: (value) => value === 0 ? "Muted" : `${Math.round(value * 100)}%`,
    getValue: (settings) => settings.tts.volume,
    setValue: (settings, value) => ({
      ...settings,
      tts: { ...settings.tts, volume: value }
    })
  }
];

export const settingSectionLabels: Record<SettingsOption["section"], string> = {
  microphone: "Microphone",
  activity: "Activity",
  recording: "Recording",
  speech: "Speech",
  transcript: "Transcript"
};

export const SETTINGS_STORAGE_KEY = "word-trail-settings-v1";
export const WORKSPACE_PREFS_STORAGE_KEY = "word-trail-workspace-prefs-v1";
export type WorkspaceView = "transcript" | "timeline" | "cards" | "focus" | "map";
export type WorkspacePreferences = {
  workspaceView: WorkspaceView;
  playbackRate: number;
  transcriptPlaybackChoice: string;
};

const VALID_WORKSPACE_VIEWS: ReadonlySet<string> = new Set<WorkspaceView>([
  "transcript",
  "timeline",
  "cards",
  "focus",
  "map"
]);

export const defaultWorkspacePreferences: WorkspacePreferences = {
  workspaceView: "transcript",
  playbackRate: 1,
  transcriptPlaybackChoice: "source:normalized"
};

function applyParamsToSettings(base: RuntimeSettings, params: URLSearchParams): RuntimeSettings {
  const settings = settingsOptions.reduce((currentSettings, option) => {
    const rawValue = params.get(option.key);
    if (rawValue === null) return currentSettings;

    if (option.kind === "checkbox") {
      return option.setValue(currentSettings, rawValue === "1" || rawValue === "true");
    }

    if (option.kind === "number" || option.kind === "slider") {
      const parsed = Number(rawValue);
      if (!Number.isFinite(parsed)) return currentSettings;
      return option.setValue(currentSettings, clamp(parsed, option.min, option.max));
    }

    if (option.kind !== "select") return currentSettings;
    if (!option.options.some((item) => item.value === rawValue)) return currentSettings;
    return option.setValue(currentSettings, rawValue);
  }, cloneRuntimeSettings(base));

  const selectedVoiceId = params.get("voice");
  const microphoneDeviceId = params.get("mic");
  const rawPageStyle = params.get("pageStyle");
  const pageStyle = rawPageStyle !== null ? decodePageStyle(rawPageStyle) : clonePageStyle(settings.pageStyle);

  return {
    ...settings,
    microphone: {
      ...settings.microphone,
      deviceId: microphoneDeviceId !== null ? microphoneDeviceId : settings.microphone.deviceId
    },
    pageStyle,
    subtitles: {
      ...settings.subtitles,
      fontFamily: getTypefaceAssFamily(pageStyle.fontFamily)
    },
    tts: {
      ...settings.tts,
      selectedVoiceId: selectedVoiceId !== null ? selectedVoiceId : settings.tts.selectedVoiceId
    }
  };
}

function serializeSettingsToParams(settings: RuntimeSettings, baseSearch = ""): URLSearchParams {
  const params = new URLSearchParams(baseSearch);
  for (const option of settingsOptions) {
    const value = option.getValue(settings);
    params.set(option.key, option.kind === "checkbox" ? (value ? "1" : "0") : String(value));
  }
  params.set("voice", settings.tts.selectedVoiceId);
  params.set("mic", settings.microphone.deviceId);
  params.set("pageStyle", encodePageStyle(settings.pageStyle));
  return params;
}

export function readSettingsFromUrl(search = window.location.search) {
  return applyParamsToSettings(defaultRuntimeSettings, new URLSearchParams(search));
}

export function readPersistedSettings(): RuntimeSettings {
  try {
    const stored = window.localStorage?.getItem(SETTINGS_STORAGE_KEY);
    if (!stored) return cloneRuntimeSettings(defaultRuntimeSettings);
    return applyParamsToSettings(defaultRuntimeSettings, new URLSearchParams(stored));
  } catch {
    return cloneRuntimeSettings(defaultRuntimeSettings);
  }
}

export function loadInitialSettings(search = window.location.search): RuntimeSettings {
  const persisted = readPersistedSettings();
  const urlParams = new URLSearchParams(search);
  if ([...urlParams.keys()].length === 0) {
    return persisted;
  }
  return applyParamsToSettings(persisted, urlParams);
}

export function savePersistedSettings(settings: RuntimeSettings) {
  try {
    const params = serializeSettingsToParams(settings);
    window.localStorage?.setItem(SETTINGS_STORAGE_KEY, params.toString());
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function clearPersistedSettings() {
  try {
    window.localStorage?.removeItem(SETTINGS_STORAGE_KEY);
    window.localStorage?.removeItem(WORKSPACE_PREFS_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

export function readWorkspacePreferences(): WorkspacePreferences {
  try {
    const raw = window.localStorage?.getItem(WORKSPACE_PREFS_STORAGE_KEY);
    if (!raw) return { ...defaultWorkspacePreferences };
    const parsed = JSON.parse(raw) as Partial<WorkspacePreferences>;
    const workspaceView = typeof parsed.workspaceView === "string" && VALID_WORKSPACE_VIEWS.has(parsed.workspaceView)
      ? (parsed.workspaceView as WorkspaceView)
      : defaultWorkspacePreferences.workspaceView;
    const playbackRate = typeof parsed.playbackRate === "number" && Number.isFinite(parsed.playbackRate)
      ? clamp(parsed.playbackRate, 0.5, 2)
      : defaultWorkspacePreferences.playbackRate;
    const transcriptPlaybackChoice = typeof parsed.transcriptPlaybackChoice === "string" && parsed.transcriptPlaybackChoice.length > 0
      ? parsed.transcriptPlaybackChoice
      : defaultWorkspacePreferences.transcriptPlaybackChoice;
    return { workspaceView, playbackRate, transcriptPlaybackChoice };
  } catch {
    return { ...defaultWorkspacePreferences };
  }
}

export function saveWorkspacePreferences(prefs: WorkspacePreferences) {
  try {
    window.localStorage?.setItem(WORKSPACE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function encodeSettingsInUrl(settings: RuntimeSettings) {
  const params = serializeSettingsToParams(settings, window.location.search);
  const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
  window.history.replaceState(null, "", nextUrl);
}

export function cloneRuntimeSettings(settings: RuntimeSettings): RuntimeSettings {
  return {
    ...settings,
    translation: { ...settings.translation },
    audio: { ...settings.audio },
    transcription: { ...settings.transcription },
    vad: {
      ...settings.vad,
      adaptiveRms: { ...settings.vad.adaptiveRms },
      fixedRms: { ...settings.vad.fixedRms },
      rmsZcr: { ...settings.vad.rmsZcr },
      silero: { ...settings.vad.silero },
      ml: {
        ...settings.vad.ml,
        speechLabels: [...settings.vad.ml.speechLabels]
      }
    },
    waveform: { ...settings.waveform },
    transcript: { ...settings.transcript },
    subtitles: { ...settings.subtitles },
    microphone: { ...settings.microphone },
    pageStyle: clonePageStyle(settings.pageStyle),
    recording: { ...settings.recording },
    tts: {
      ...settings.tts,
      woof: { ...settings.tts.woof, voices: settings.tts.woof.voices.map((voice) => ({ ...voice })) },
      supertonic: {
        ...settings.tts.supertonic,
        voices: settings.tts.supertonic.voices.map((voice) => ({ ...voice }))
      }
    }
  };
}

export function getRealtimeSilenceRms(settings: RuntimeSettings) {
  if (settings.vad.mode === "fixed-rms") return settings.vad.fixedRms.threshold;
  if (settings.vad.mode === "rms-zcr") return settings.vad.rmsZcr.minRms;
  if (settings.vad.mode === "silero-vad") {
    const fallbackMode = settings.vad.silero.fallbackMode;
    if (fallbackMode === "fixed-rms") return settings.vad.fixedRms.threshold;
    if (fallbackMode === "rms-zcr") return settings.vad.rmsZcr.minRms;
  }
  if (settings.vad.mode === "transformers-audio-classification") {
    const fallbackMode = settings.vad.ml.fallbackMode;
    if (fallbackMode === "fixed-rms") return settings.vad.fixedRms.threshold;
    if (fallbackMode === "rms-zcr") return settings.vad.rmsZcr.minRms;
  }
  return settings.vad.adaptiveRms.minRms;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatRmsValue(value: number) {
  return value.toFixed(3);
}
