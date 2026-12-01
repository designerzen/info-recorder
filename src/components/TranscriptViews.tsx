import { h, Fragment } from "../ui/dom";
import type { TranscriptSentence } from "../transcript/timedTranscript";
import type { LocatedTranscriptSentence } from "../transcript/locatedTranscript";
import { formatClock } from "../transcript/sentenceMeta";
import { ChevronLeft, ChevronRight, MapPin, Play, Square } from "../ui/icons";

type ViewCommonProps = {
  sentences: TranscriptSentence[];
  locatedById: Map<string, LocatedTranscriptSentence>;
  translations: Record<string, string> | null;
  translationLanguage: string;
  partialText: string;
  disabled: boolean;
  editing: boolean;
  onPlay: (sentence: TranscriptSentence) => void;
  onEdit: (sentence: TranscriptSentence, text: string) => void;
};

function formatSentenceTime(sentence: TranscriptSentence): string {
  if (typeof sentence.startMs === "number" && Number.isFinite(sentence.startMs)) {
    return formatClock(sentence.startMs);
  }
  return "--:--";
}

function formatSentenceDuration(sentence: TranscriptSentence): string {
  if (
    typeof sentence.startMs === "number" &&
    typeof sentence.endMs === "number" &&
    sentence.endMs > sentence.startMs
  ) {
    const seconds = (sentence.endMs - sentence.startMs) / 1000;
    return seconds < 10 ? `${seconds.toFixed(1)}s` : `${Math.round(seconds)}s`;
  }
  return "";
}

function renderSentenceBody(
  sentence: TranscriptSentence,
  disabled: boolean,
  editing: boolean,
  onPlay: (sentence: TranscriptSentence) => void,
  onEdit: (sentence: TranscriptSentence, text: string) => void
) {
  if (editing) {
    return (
      <textarea
        className="sentence-editor"
        aria-label={`Edit sentence: ${sentence.text}`}
        rows={Math.max(1, Math.ceil(sentence.text.length / 56))}
        value={sentence.text}
        onChange={(event: Event) => {
          event.stopPropagation();
        }}
        onBlur={(event: FocusEvent) => {
          const text = (event.target as HTMLTextAreaElement).value;
          if (text.trim() !== sentence.text) onEdit(sentence, text);
        }}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      className="sentence-button"
      data-sentence-id={sentence.id}
      aria-disabled={disabled ? "true" : undefined}
      onClick={() => {
        if (!disabled && !window.getSelection()?.toString()) onPlay(sentence);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!disabled && !event.repeat) onPlay(sentence);
      }}
    >
      {sentence.words.length
        ? sentence.words.map((word, wordIndex) => (
            <span key={wordIndex} className="sentence-word">
              {word.text}
            </span>
          ))
        : sentence.text}
    </span>
  );
}

export function TimelineTranscriptView({
  sentences,
  locatedById,
  translations,
  translationLanguage,
  partialText,
  disabled,
  editing,
  onPlay,
  onEdit
}: ViewCommonProps) {
  return (
    <ol className="timeline-list" aria-label="Timestamped transcript">
      {sentences.map((sentence, index) => {
        const location = locatedById.get(sentence.id);
        const duration = formatSentenceDuration(sentence);
        const translationText = translations?.[sentence.id];
        return (
          <li key={sentence.id} className="timeline-row">
            <div className="timeline-gutter">
              <time className="timeline-time">{formatSentenceTime(sentence)}</time>
              {duration ? <span className="timeline-duration">{duration}</span> : null}
              <span className="timeline-index" aria-hidden="true">#{index + 1}</span>
            </div>
            <div className="timeline-content">
              {renderSentenceBody(sentence, disabled, editing, onPlay, onEdit)}
              {translationText ? (
                <span className="sentence-translation" lang={translationLanguage} dir="auto">
                  {translationText}
                </span>
              ) : null}
              {location ? (
                <span className="sentence-location-tag">
                  <MapPin size={14} aria-hidden="true" />
                  <span>
                    {location.LAT.toFixed(4)}, {location.LONG.toFixed(4)}
                  </span>
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
      {partialText ? (
        <li key="partial" className="timeline-row timeline-row-partial">
          <div className="timeline-gutter">
            <span className="timeline-time">Live</span>
          </div>
          <div className="timeline-content">
            <span className="partial">{partialText}</span>
          </div>
        </li>
      ) : null}
    </ol>
  );
}

export function CardsTranscriptView({
  sentences,
  locatedById,
  translations,
  translationLanguage,
  partialText,
  disabled,
  editing,
  onPlay,
  onEdit
}: ViewCommonProps) {
  return (
    <div className="cards-list" role="list" aria-label="Transcript phrase cards">
      {sentences.map((sentence, index) => {
        const location = locatedById.get(sentence.id);
        const duration = formatSentenceDuration(sentence);
        const translationText = translations?.[sentence.id];
        return (
          <article key={sentence.id} className="phrase-card" role="listitem">
            <header className="phrase-card-meta">
              <span className="phrase-card-number">Phrase {index + 1}</span>
              <time className="phrase-card-time">
                {formatSentenceTime(sentence)}
                {duration ? ` · ${duration}` : ""}
              </time>
              {location ? (
                <span className="sentence-location-tag">
                  <MapPin size={14} aria-hidden="true" />
                  <span>Located</span>
                </span>
              ) : null}
            </header>
            <div className="phrase-card-body">
              {renderSentenceBody(sentence, disabled, editing, onPlay, onEdit)}
              {translationText ? (
                <p className="sentence-translation" lang={translationLanguage} dir="auto">
                  {translationText}
                </p>
              ) : null}
            </div>
          </article>
        );
      })}
      {partialText ? (
        <article key="partial" className="phrase-card phrase-card-partial" role="listitem">
          <header className="phrase-card-meta">
            <span className="phrase-card-number">Listening…</span>
          </header>
          <div className="phrase-card-body">
            <p className="partial">{partialText}</p>
          </div>
        </article>
      ) : null}
    </div>
  );
}

export function FocusTranscriptView({
  sentences,
  locatedById,
  translations,
  translationLanguage,
  partialText,
  disabled,
  activeSentenceId,
  focusIndex,
  isSpeaking,
  onSelectIndex,
  onPlay,
  onStop
}: Omit<ViewCommonProps, "editing" | "onEdit"> & {
  activeSentenceId: string | null;
  focusIndex: number;
  isSpeaking: boolean;
  onSelectIndex: (nextIndex: number) => void;
  onStop: () => void;
}) {
  const activeIdx = activeSentenceId
    ? sentences.findIndex((item) => item.id === activeSentenceId)
    : -1;
  const effectiveIndex =
    activeIdx >= 0
      ? activeIdx
      : sentences.length > 0
        ? Math.max(0, Math.min(focusIndex, sentences.length - 1))
        : -1;
  const current = effectiveIndex >= 0 ? sentences[effectiveIndex] : null;
  const location = current ? locatedById.get(current.id) : undefined;
  const translationText = current ? translations?.[current.id] : undefined;

  if (!current && !partialText) {
    return (
      <div className="focus-stage">
        <p className="focus-empty">Start speaking or upload media to see live captions here.</p>
      </div>
    );
  }

  return (
    <div className="focus-stage">
      <div className="focus-caption-frame" aria-live="polite">
        {current ? (
          <>
            <div className="focus-meta">
              <span>
                Sentence {effectiveIndex + 1} of {sentences.length}
              </span>
              <time>{formatSentenceTime(current)}</time>
              {location ? (
                <span className="sentence-location-tag">
                  <MapPin size={14} aria-hidden="true" />
                  <span>
                    {location.LAT.toFixed(4)}, {location.LONG.toFixed(4)}
                  </span>
                </span>
              ) : null}
            </div>
            <div className="focus-sentence">
              <span
                role="button"
                tabIndex={0}
                className="sentence-button"
                data-sentence-id={current.id}
                aria-disabled={disabled ? "true" : undefined}
                onClick={() => {
                  if (!disabled && !window.getSelection()?.toString()) onPlay(current);
                }}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  if (!disabled && !event.repeat) onPlay(current);
                }}
              >
                {current.words.length
                  ? current.words.map((word, wordIndex) => (
                      <span key={wordIndex} className="sentence-word">
                        {word.text}
                      </span>
                    ))
                  : current.text}
              </span>
            </div>
            {translationText ? (
              <p className="focus-translation" lang={translationLanguage} dir="auto">
                {translationText}
              </p>
            ) : null}
          </>
        ) : null}
        {partialText ? <p className="focus-partial">{partialText}</p> : null}
      </div>
      {sentences.length > 0 ? (
        <div className="focus-controls" role="group" aria-label="Sentence navigation">
          <button
            type="button"
            disabled={effectiveIndex <= 0}
            onClick={() => onSelectIndex(Math.max(0, effectiveIndex - 1))}
            aria-label="Previous sentence"
          >
            <ChevronLeft size={20} aria-hidden="true" />
            <span>Previous</span>
          </button>
          {current ? (
            isSpeaking && activeSentenceId === current.id ? (
              <button type="button" onClick={onStop} aria-label="Stop sentence playback">
                <Square size={18} aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                data-intent="primary"
                disabled={disabled}
                onClick={() => onPlay(current)}
                aria-label="Play current sentence"
              >
                <Play size={18} aria-hidden="true" />
                <span>Play</span>
              </button>
            )
          ) : null}
          <button
            type="button"
            disabled={effectiveIndex >= sentences.length - 1}
            onClick={() => onSelectIndex(Math.min(sentences.length - 1, effectiveIndex + 1))}
            aria-label="Next sentence"
          >
            <span>Next</span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
