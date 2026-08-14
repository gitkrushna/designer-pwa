import {
  ArrowRight,
  Camera,
  Check,
  Download,
  ImagePlus,
  Images,
  KeyRound,
  Languages,
  LoaderCircle,
  LockKeyhole,
  MessageCircleMore,
  Moon,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Type,
  X,
} from "lucide-react";
import { AuthButton } from "./components/AuthButton";
import { ProjectShelf } from "./components/ProjectShelf";
import { useEffect, useMemo, useRef, useState } from "react";
import { defaultConfig, placementPresets } from "./constants";
import { copyByLanguage, type AppCopy, type Language } from "./copy";
import { emptyDraft, validateDraft } from "./domain";
import { downloadImage, imageFileToAsset, releaseImage } from "./image-utils";
import { generatePreview } from "./providers/image-provider";
import { openWhatsAppFallback, sharePreview } from "./share";
import type {
  AppConfig,
  AssetRole,
  CreateDraft,
  ImageGenerationResult,
  UploadedImage,
  ValidationField,
} from "./types";

type Theme = "light" | "dark";

export default function App() {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [draft, setDraft] = useState<CreateDraft>(() => emptyDraft());
  const [issues, setIssues] = useState<Set<ValidationField>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [result, setResult] = useState<ImageGenerationResult | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [accessPin, setAccessPin] = useState("");
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [easyRead, setEasyRead] = useState(initialEasyRead);
  const resultRef = useRef<HTMLElement>(null);
  const copy = copyByLanguage[language];

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dataset.theme = theme;
    root.dataset.readable = easyRead ? "true" : "false";
    root.style.colorScheme = theme;

    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    themeMeta?.setAttribute("content", theme === "dark" ? "#080d0a" : "#111814");

    try {
      localStorage.setItem("designer-language", language);
      localStorage.setItem("designer-theme", theme);
      localStorage.setItem("designer-easy-read", String(easyRead));
    } catch {
      // Preferences still work for the current session when storage is unavailable.
    }
  }, [easyRead, language, theme]);

  useEffect(() => {
    let active = true;

    fetch("/api/config", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        if (!response.ok) return defaultConfig;
        return (await response.json()) as AppConfig;
      })
      .then((nextConfig) => {
        if (active) setConfig(nextConfig);
      })
      .catch(() => {
        // Static/local development intentionally falls back to no-cost demo mode.
      });

    return () => {
      active = false;
    };
  }, []);

  const completedSteps = useMemo(
    () =>
      [
        draft.roomPhoto,
        draft.materialPhoto,
        draft.placementPreset || draft.customPrompt.trim(),
        draft.inspirationPhoto,
      ].filter(Boolean).length,
    [draft],
  );

  const preferences = {
    language,
    theme,
    easyRead,
    copy,
    onLanguage: () => setLanguage((current) => (current === "en" ? "hi" : "en")),
    onTheme: () => setTheme((current) => (current === "light" ? "dark" : "light")),
    onEasyRead: () => setEasyRead((current) => !current),
  };

  async function createPreview() {
    const nextIssues = validateDraft(draft);
    setIssues(new Set(nextIssues.map((issue) => issue.field)));

    if (nextIssues.length > 0) {
      setToast(copy.missingDetails);
      document
        .getElementById(nextIssues[0].field)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setGenerating(true);
    setLoadingIndex(0);
    setToast(null);

    const progress = window.setInterval(() => {
      setLoadingIndex((current) => Math.min(current + 1, copy.loadingLines.length - 1));
    }, 850);

    try {
      const nextResult = await generatePreview(draft, config, accessPin);
      setResult(nextResult);
      window.setTimeout(
        () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        80,
      );
    } catch (error) {
      setToast(
        language === "hi"
          ? copy.generationError
          : error instanceof Error
            ? error.message
            : copy.generationError,
      );
    } finally {
      window.clearInterval(progress);
      setGenerating(false);
    }
  }

  function startAgain() {
    releaseImage(draft.roomPhoto);
    releaseImage(draft.materialPhoto);
    releaseImage(draft.inspirationPhoto);
    setDraft(emptyDraft());
    setIssues(new Set());
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (config.pinRequired && !accessPin) {
    return <AccessGate onUnlock={setAccessPin} preferences={preferences} />;
  }

  return (
    <div className="app-frame">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Designer home">
          <span className="brand-mark" aria-hidden="true">
            D
          </span>
          <span>
            <strong>Designer</strong>
            <small>{copy.roomPreview}</small>
          </span>
        </a>

        <div className="topbar-actions">
          <span className={config.mode === "live" ? "mode-badge live" : "mode-badge"}>
            <span aria-hidden="true" />
            {config.mode === "live" ? copy.aiLive : copy.demoMode}
          </span>
          <AuthButton />
          <PreferenceControls {...preferences} />
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">{copy.sellEyebrow}</p>
            <h1>{copy.heroTitle}</h1>
            <p>{copy.heroBody}</p>
          </div>

          <div className="progress-card" aria-label={`${completedSteps} of 4 details added`}>
            <span>{completedSteps}/4</span>
            <div>
              <strong>{completedSteps === 4 ? copy.readyToCreate : copy.previewDetails}</strong>
              <div className="progress-track">
                <span style={{ width: `${(completedSteps / 4) * 100}%` }} />
              </div>
            </div>
          </div>
        </section>

        <ProjectShelf />

        <div className="workflow">
          <UploadStep
            id="roomPhoto"
            number="01"
            title={copy.roomTitle}
            description={copy.roomDescription}
            role="room"
            image={draft.roomPhoto}
            status={copy.required}
            invalid={issues.has("roomPhoto")}
            checks={copy.roomChecks}
            copy={copy}
            onChange={(roomPhoto) => {
              setDraft((current) => ({ ...current, roomPhoto }));
              setIssues((current) => without(current, "roomPhoto"));
              setResult(null);
            }}
            onError={setToast}
          />

          <UploadStep
            id="materialPhoto"
            number="02"
            title={copy.materialTitle}
            description={copy.materialDescription}
            role="material"
            image={draft.materialPhoto}
            status={copy.required}
            invalid={issues.has("materialPhoto")}
            checks={copy.materialChecks}
            copy={copy}
            onChange={(materialPhoto) => {
              setDraft((current) => ({ ...current, materialPhoto }));
              setIssues((current) => without(current, "materialPhoto"));
              setResult(null);
            }}
            onError={setToast}
          />

          <section
            id="placementInstruction"
            className={issues.has("placementInstruction") ? "step-card invalid" : "step-card"}
          >
            <StepHeading number="03" title={copy.targetTitle} status={copy.chooseOne} />
            <p className="step-description">{copy.targetDescription}</p>

            <div className="placement-grid">
              {placementPresets.map((placement) => (
                <button
                  type="button"
                  key={placement}
                  className={draft.placementPreset === placement ? "placement active" : "placement"}
                  aria-pressed={draft.placementPreset === placement}
                  onClick={() => {
                    setDraft((current) => ({
                      ...current,
                      placementPreset: placement,
                      customPrompt: "",
                    }));
                    setIssues((current) => without(current, "placementInstruction"));
                    setResult(null);
                  }}
                >
                  <span>{copy.placementLabels[placement]}</span>
                  {draft.placementPreset === placement && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>

            <div className="choice-divider">
              <span>{copy.or}</span>
            </div>

            <label className="prompt-field" htmlFor="customPrompt">
              <span>{copy.promptLabel}</span>
              <textarea
                id="customPrompt"
                rows={3}
                maxLength={300}
                value={draft.customPrompt}
                placeholder={copy.promptPlaceholder}
                onChange={(event) => {
                  const customPrompt = event.target.value;
                  setDraft((current) => ({
                    ...current,
                    customPrompt,
                    placementPreset: customPrompt.trim() ? "" : current.placementPreset,
                  }));
                  if (customPrompt.trim()) {
                    setIssues((current) => without(current, "placementInstruction"));
                  }
                  setResult(null);
                }}
              />
              <small>{copy.promptHint}</small>
            </label>

            {issues.has("placementInstruction") && (
              <p className="field-error">{copy.targetError}</p>
            )}
          </section>

          <UploadStep
            id="inspirationPhoto"
            number="04"
            title={copy.inspirationTitle}
            description={copy.inspirationDescription}
            role="inspiration"
            image={draft.inspirationPhoto}
            status={copy.optional}
            invalid={false}
            checks={copy.inspirationChecks}
            copy={copy}
            onChange={(inspirationPhoto) => {
              setDraft((current) => ({ ...current, inspirationPhoto }));
              setResult(null);
            }}
            onError={setToast}
          />
        </div>

        <aside className="privacy-note">
          <ShieldCheck size={20} aria-hidden="true" />
          <div>
            <strong>{copy.privacyTitle}</strong>
            <p>{copy.privacyBody}</p>
          </div>
        </aside>

        {generating && (
          <GeneratingCard loadingLine={copy.loadingLines[loadingIndex]} copy={copy} />
        )}

        {result && (
          <ResultCard
            ref={resultRef}
            result={result}
            copy={copy}
            onStartAgain={startAgain}
            onShareNotice={setToast}
          />
        )}

        <div className="action-dock">
          <div>
            <small>{config.mode === "live" ? config.model : copy.noAiCost}</small>
            <strong>{result ? copy.anotherOption : copy.onePreview}</strong>
          </div>
          <button type="button" className="create-button" disabled={generating} onClick={createPreview}>
            {generating ? <LoaderCircle className="spin" size={19} /> : <Sparkles size={19} />}
            {generating ? copy.creating : result ? copy.tryAgain : copy.create}
            {!generating && <ArrowRight size={18} />}
          </button>
        </div>
      </main>

      {toast && (
        <button type="button" className="toast" onClick={() => setToast(null)}>
          {toast}
        </button>
      )}
    </div>
  );
}

interface PreferenceProps {
  language: Language;
  theme: Theme;
  easyRead: boolean;
  copy: AppCopy;
  onLanguage: () => void;
  onTheme: () => void;
  onEasyRead: () => void;
}

function PreferenceControls({
  language,
  theme,
  easyRead,
  copy,
  onLanguage,
  onTheme,
  onEasyRead,
}: PreferenceProps) {
  return (
    <div className="preference-controls" aria-label="Display preferences">
      <button
        type="button"
        className="preference-button language-button"
        onClick={onLanguage}
        aria-label={language === "en" ? copy.switchToHindi : copy.switchToEnglish}
        title={language === "en" ? copy.switchToHindi : copy.switchToEnglish}
      >
        <Languages size={16} aria-hidden="true" />
        <span>{language === "en" ? "हिंदी" : "EN"}</span>
      </button>
      <button
        type="button"
        className="preference-button"
        onClick={onTheme}
        aria-label={theme === "light" ? copy.useDarkMode : copy.useLightMode}
        title={theme === "light" ? copy.useDarkMode : copy.useLightMode}
      >
        {theme === "light" ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
      </button>
      <button
        type="button"
        className={easyRead ? "preference-button active" : "preference-button"}
        onClick={onEasyRead}
        aria-pressed={easyRead}
        aria-label={easyRead ? copy.disableEasyRead : copy.enableEasyRead}
        title={easyRead ? copy.disableEasyRead : copy.enableEasyRead}
      >
        <Type size={16} aria-hidden="true" />
        <span>A+</span>
      </button>
    </div>
  );
}

function AccessGate({
  onUnlock,
  preferences,
}: {
  onUnlock: (pin: string) => void;
  preferences: PreferenceProps;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const { copy } = preferences;

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{4,8}$/.test(pin)) {
      setError(copy.pinError);
      return;
    }

    setChecking(true);
    setError("");

    try {
      const response = await fetch("/api/access", { method: "POST", headers: { "x-app-pin": pin } });
      if (!response.ok) throw new Error(copy.pinError);
      onUnlock(pin);
    } catch {
      setError(copy.pinError);
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="gate">
      <div className="gate-preferences">
        <PreferenceControls {...preferences} />
      </div>
      <form className="gate-card" onSubmit={unlock}>
        <span className="gate-icon">
          <LockKeyhole size={24} />
        </span>
        <p className="eyebrow">{copy.accessEyebrow}</p>
        <h1>{copy.accessTitle}</h1>
        <p>{copy.accessBody}</p>
        <label>
          <span>{copy.pinLabel}</span>
          <div className="pin-input">
            <KeyRound size={18} aria-hidden="true" />
            <input
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 8))}
              aria-describedby={error ? "pin-error" : undefined}
              autoFocus
            />
          </div>
        </label>
        {error && (
          <p id="pin-error" className="field-error">
            {error}
          </p>
        )}
        <button className="create-button gate-button" disabled={checking}>
          {checking ? <LoaderCircle className="spin" size={18} /> : <ArrowRight size={18} />}
          {checking ? copy.checking : copy.openDesigner}
        </button>
      </form>
    </main>
  );
}

function UploadStep({
  id,
  number,
  title,
  description,
  role,
  image,
  status,
  invalid,
  checks,
  copy,
  onChange,
  onError,
}: {
  id: string;
  number: string;
  title: string;
  description: string;
  role: AssetRole;
  image: UploadedImage | null;
  status: string;
  invalid: boolean;
  checks: string[];
  copy: AppCopy;
  onChange: (image: UploadedImage | null) => void;
  onError: (message: string) => void;
}) {
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  async function selectFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    setProcessing(true);
    setDragActive(false);
    try {
      const nextImage = await imageFileToAsset(file, role);
      releaseImage(image);
      onChange(nextImage);
    } catch (error) {
      onError(localizeImageError(error, copy));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <section
      id={id}
      className={`step-card${invalid ? " invalid" : ""}${dragActive ? " drag-active" : ""}`}
      onDragEnter={(event) => {
        event.preventDefault();
        if (!processing) setDragActive(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setDragActive(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        void selectFile(event.dataTransfer.files);
      }}
    >
      <StepHeading number={number} title={title} status={status} />
      <p className="step-description">{description}</p>

      {image ? (
        <div className="photo-preview">
          <img src={image.previewUrl} alt={`${title} selected`} />
          <div className="photo-meta">
            <div>
              <strong>{copy.photoAdded}</strong>
              <span>
                {image.width} × {image.height}
              </span>
            </div>
            <button
              type="button"
              aria-label={copy.removePhoto}
              onClick={() => {
                releaseImage(image);
                onChange(null);
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>
      ) : (
        <div className="upload-panel">
          <ImagePlus size={28} aria-hidden="true" />
          <strong>{processing ? copy.preparingPhoto : copy.addPhoto}</strong>
          <span>{copy.dropHint}</span>
          <small>{copy.formats}</small>
        </div>
      )}

      <div className="photo-actions">
        <button type="button" disabled={processing} onClick={() => cameraInput.current?.click()}>
          <Camera size={17} aria-hidden="true" />
          {copy.camera}
        </button>
        <button type="button" disabled={processing} onClick={() => galleryInput.current?.click()}>
          <Images size={17} aria-hidden="true" />
          {copy.gallery}
        </button>
      </div>

      <input
        ref={cameraInput}
        className="visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={(event) => {
          void selectFile(event.target.files);
          event.currentTarget.value = "";
        }}
      />
      <input
        ref={galleryInput}
        className="visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          void selectFile(event.target.files);
          event.currentTarget.value = "";
        }}
      />

      <ul className="quality-list" aria-label={`${title} quality guidance`}>
        {checks.map((check) => (
          <li key={check}>
            <Check size={13} aria-hidden="true" />
            {check}
          </li>
        ))}
      </ul>
      {invalid && <p className="field-error">{copy.photoRequired}</p>}
    </section>
  );
}

function StepHeading({ number, title, status }: { number: string; title: string; status: string }) {
  return (
    <div className="step-heading">
      <span>{number}</span>
      <h2>{title}</h2>
      <small>{status}</small>
    </div>
  );
}

function GeneratingCard({ loadingLine, copy }: { loadingLine: string; copy: AppCopy }) {
  return (
    <section className="generating-card" aria-live="polite">
      <div className="loader-orbit">
        <Sparkles size={24} />
      </div>
      <div>
        <p className="eyebrow">{copy.creatingEyebrow}</p>
        <h2>{loadingLine}</h2>
        <p>{copy.keepOpen}</p>
      </div>
    </section>
  );
}

const ResultCard = ({
  ref,
  result,
  copy,
  onStartAgain,
  onShareNotice,
}: {
  ref: React.Ref<HTMLElement>;
  result: ImageGenerationResult;
  copy: AppCopy;
  onStartAgain: () => void;
  onShareNotice: (message: string) => void;
}) => {
  async function share() {
    try {
      const shareMode = await sharePreview(result.outputUrl, copy.shareMessage, copy.resultTitle);
      if (shareMode === "fallback") {
        await downloadImage(result.outputUrl, "designer-room-preview.jpg");
        openWhatsAppFallback(copy.shareMessage);
        onShareNotice(copy.shareFallback);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      onShareNotice(copy.shareUnavailable);
    }
  }

  return (
    <section ref={ref} className="result-card">
      <div className="result-heading">
        <div>
          <p className="eyebrow">{copy.readyEyebrow}</p>
          <h2>{copy.resultTitle}</h2>
        </div>
        <span className={result.mode === "live" ? "result-mode live" : "result-mode"}>
          {result.mode === "live" ? copy.aiPreview : copy.demoOverlay}
        </span>
      </div>

      <div className="result-image">
        <img src={result.outputUrl} alt={copy.resultAlt} />
      </div>

      {result.mode === "mock" && <p className="demo-notice">{copy.demoNotice}</p>}

      <div className="result-actions">
        <button type="button" className="whatsapp-button" onClick={() => void share()}>
          <MessageCircleMore size={18} />
          {copy.shareWhatsApp}
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => downloadImage(result.outputUrl, "designer-room-preview.jpg")}
        >
          <Download size={18} />
          {copy.download}
        </button>
        <button type="button" className="secondary-button" onClick={onStartAgain}>
          <RefreshCcw size={18} />
          {copy.startAgain}
        </button>
      </div>
    </section>
  );
};

function localizeImageError(error: unknown, copy: AppCopy) {
  if (!(error instanceof Error)) return copy.imageProcessingError;
  if (error.message.includes("JPG")) return copy.invalidImage;
  if (error.message.includes("10 MB")) return copy.imageTooLarge;
  if (error.message.includes("too small")) return copy.imageTooSmall;
  return copy.imageProcessingError;
}

function without(current: Set<ValidationField>, field: ValidationField) {
  const next = new Set(current);
  next.delete(field);
  return next;
}

function initialLanguage(): Language {
  return storedPreference("designer-language") === "hi" ? "hi" : "en";
}

function initialTheme(): Theme {
  const stored = storedPreference("designer-theme");
  if (stored === "dark" || stored === "light") return stored;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function initialEasyRead() {
  return storedPreference("designer-easy-read") === "true";
}

function storedPreference(key: string) {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
