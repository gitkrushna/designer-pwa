import {
  ArrowRight,
  Camera,
  Check,
  Download,
  ImagePlus,
  Images,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  MessageCircleMore,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { defaultConfig, loadingLines, placementPresets } from "./constants";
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

export default function App() {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [draft, setDraft] = useState<CreateDraft>(() => emptyDraft());
  const [issues, setIssues] = useState<Set<ValidationField>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [result, setResult] = useState<ImageGenerationResult | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [accessPin, setAccessPin] = useState("");
  const resultRef = useRef<HTMLElement>(null);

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
      [draft.roomPhoto, draft.materialPhoto, draft.placementPreset, draft.inspirationPhoto].filter(Boolean)
        .length,
    [draft],
  );

  async function createPreview() {
    const nextIssues = validateDraft(draft);
    setIssues(new Set(nextIssues.map((issue) => issue.field)));

    if (nextIssues.length > 0) {
      setToast("Add the missing details to continue.");
      document.getElementById(nextIssues[0].field)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setGenerating(true);
    setLoadingIndex(0);
    setToast(null);

    const progress = window.setInterval(() => {
      setLoadingIndex((current) => Math.min(current + 1, loadingLines.length - 1));
    }, 850);

    try {
      const nextResult = await generatePreview(draft, config, accessPin);
      setResult(nextResult);
      window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (error) {
      setToast(error instanceof Error ? error.message : "The preview could not be created. Please try again.");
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
    return <AccessGate onUnlock={setAccessPin} />;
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
            <small>Room preview</small>
          </span>
        </a>

        <span className={config.mode === "live" ? "mode-badge live" : "mode-badge"}>
          <span aria-hidden="true" />
          {config.mode === "live" ? "AI live" : "Demo mode"}
        </span>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Sell with confidence</p>
            <h1>Show the finish before it is fitted.</h1>
            <p>
              Add one room photo, one material photo, and choose the surface. Designer prepares a
              customer-ready preview.
            </p>
          </div>

          <div className="progress-card" aria-label={`${completedSteps} of 4 details added`}>
            <span>{completedSteps}/4</span>
            <div>
              <strong>{completedSteps === 4 ? "Ready to create" : "Preview details"}</strong>
              <div className="progress-track">
                <span style={{ width: `${(completedSteps / 4) * 100}%` }} />
              </div>
            </div>
          </div>
        </section>

        <div className="workflow">
          <UploadStep
            id="roomPhoto"
            number="01"
            title="Room photo"
            description="Keep the full target wall visible in clear, even light."
            role="room"
            image={draft.roomPhoto}
            required
            invalid={issues.has("roomPhoto")}
            checks={["Full wall visible", "Straight camera angle", "Good daylight"]}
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
            title="Material photo"
            description="Photograph the material flat, close, and without glare."
            role="material"
            image={draft.materialPhoto}
            required
            invalid={issues.has("materialPhoto")}
            checks={["Pattern fills frame", "Even lighting", "Sharp focus"]}
            onChange={(materialPhoto) => {
              setDraft((current) => ({ ...current, materialPhoto }));
              setIssues((current) => without(current, "materialPhoto"));
              setResult(null);
            }}
            onError={setToast}
          />

          <section
            id="placementPreset"
            className={issues.has("placementPreset") ? "step-card invalid" : "step-card"}
          >
            <StepHeading number="03" title="Where should it go?" required />
            <div className="placement-grid">
              {placementPresets.map((placement) => (
                <button
                  type="button"
                  key={placement}
                  className={draft.placementPreset === placement ? "placement active" : "placement"}
                  aria-pressed={draft.placementPreset === placement}
                  onClick={() => {
                    setDraft((current) => ({ ...current, placementPreset: placement }));
                    setIssues((current) => without(current, "placementPreset"));
                    setResult(null);
                  }}
                >
                  <span>{placement}</span>
                  {draft.placementPreset === placement && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
            {issues.has("placementPreset") && <p className="field-error">Choose one placement.</p>}
          </section>

          <UploadStep
            id="inspirationPhoto"
            number="04"
            title="Inspiration"
            description="Optional. Used only for the overall mood—not as the material."
            role="inspiration"
            image={draft.inspirationPhoto}
            invalid={false}
            checks={["One image only", "Mood reference", "Material stays exact"]}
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
            <strong>Session only</strong>
            <p>Your selected photos are not added to a gallery or customer database.</p>
          </div>
        </aside>

        {generating && <GeneratingCard loadingIndex={loadingIndex} />}

        {result && (
          <ResultCard
            ref={resultRef}
            result={result}
            onStartAgain={startAgain}
            onShareNotice={setToast}
          />
        )}

        <div className="action-dock">
          <div>
            <small>{config.mode === "live" ? config.model : "No AI cost in demo mode"}</small>
            <strong>{result ? "Create another option" : "One preview at a time"}</strong>
          </div>
          <button type="button" className="create-button" disabled={generating} onClick={createPreview}>
            {generating ? <LoaderCircle className="spin" size={19} /> : <Sparkles size={19} />}
            {generating ? "Creating" : result ? "Try again" : "Create preview"}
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

function AccessGate({ onUnlock }: { onUnlock: (pin: string) => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{4,8}$/.test(pin)) {
      setError("Enter the shop PIN.");
      return;
    }

    setChecking(true);
    setError("");

    try {
      const response = await fetch("/api/access", { method: "POST", headers: { "x-app-pin": pin } });
      if (!response.ok) throw new Error("Incorrect PIN.");
      onUnlock(pin);
    } catch (unlockError) {
      setError(unlockError instanceof Error ? unlockError.message : "Could not verify this PIN.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="gate">
      <form className="gate-card" onSubmit={unlock}>
        <span className="gate-icon">
          <LockKeyhole size={24} />
        </span>
        <p className="eyebrow">Designer access</p>
        <h1>Enter your shop PIN</h1>
        <p>Preview generation is protected to prevent unauthorised API usage.</p>
        <label>
          <span>Shop PIN</span>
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
          {checking ? "Checking" : "Open Designer"}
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
  required,
  invalid,
  checks,
  onChange,
  onError,
}: {
  id: string;
  number: string;
  title: string;
  description: string;
  role: AssetRole;
  image: UploadedImage | null;
  required?: boolean;
  invalid: boolean;
  checks: string[];
  onChange: (image: UploadedImage | null) => void;
  onError: (message: string) => void;
}) {
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  async function selectFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    setProcessing(true);
    try {
      const nextImage = await imageFileToAsset(file, role);
      releaseImage(image);
      onChange(nextImage);
    } catch (error) {
      onError(error instanceof Error ? error.message : "The image could not be added.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <section id={id} className={invalid ? "step-card invalid" : "step-card"}>
      <StepHeading number={number} title={title} required={required} />
      <p className="step-description">{description}</p>

      {image ? (
        <div className="photo-preview">
          <img src={image.previewUrl} alt={`${title} selected`} />
          <div className="photo-meta">
            <div>
              <strong>Photo added</strong>
              <span>
                {image.width} × {image.height}
              </span>
            </div>
            <button
              type="button"
              aria-label={`Remove ${title.toLowerCase()}`}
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
          <strong>{processing ? "Preparing photo…" : `Add ${title.toLowerCase()}`}</strong>
          <span>JPG, PNG or WebP · up to 10 MB</span>
        </div>
      )}

      <div className="photo-actions">
        <button type="button" disabled={processing} onClick={() => cameraInput.current?.click()}>
          <Camera size={17} aria-hidden="true" />
          Camera
        </button>
        <button type="button" disabled={processing} onClick={() => galleryInput.current?.click()}>
          <Images size={17} aria-hidden="true" />
          Gallery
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
      {invalid && <p className="field-error">This photo is required.</p>}
    </section>
  );
}

function StepHeading({ number, title, required }: { number: string; title: string; required?: boolean }) {
  return (
    <div className="step-heading">
      <span>{number}</span>
      <h2>{title}</h2>
      <small>{required ? "Required" : "Optional"}</small>
    </div>
  );
}

function GeneratingCard({ loadingIndex }: { loadingIndex: number }) {
  return (
    <section className="generating-card" aria-live="polite">
      <div className="loader-orbit">
        <Sparkles size={24} />
      </div>
      <div>
        <p className="eyebrow">Creating preview</p>
        <h2>{loadingLines[loadingIndex]}</h2>
        <p>Please keep this page open until the result is ready.</p>
      </div>
    </section>
  );
}

const ResultCard = ({
  ref,
  result,
  onStartAgain,
  onShareNotice,
}: {
  ref: React.Ref<HTMLElement>;
  result: ImageGenerationResult;
  onStartAgain: () => void;
  onShareNotice: (message: string) => void;
}) => {
  async function share() {
    try {
      const shareMode = await sharePreview(result.outputUrl);
      if (shareMode === "fallback") {
        await downloadImage(result.outputUrl, "designer-room-preview.jpg");
        openWhatsAppFallback();
        onShareNotice("Preview downloaded. WhatsApp is ready with the message.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      onShareNotice("Sharing was unavailable. Download the preview instead.");
    }
  }

  return (
    <section ref={ref} className="result-card">
      <div className="result-heading">
        <div>
          <p className="eyebrow">Ready to show</p>
          <h2>Your room preview</h2>
        </div>
        <span className={result.mode === "live" ? "result-mode live" : "result-mode"}>
          {result.mode === "live" ? "AI preview" : "Demo overlay"}
        </span>
      </div>

      <div className="result-image">
        <img src={result.outputUrl} alt="Room with the selected material applied" />
      </div>

      {result.mode === "mock" && (
        <p className="demo-notice">This is a local demonstration. Add the API settings to enable photorealistic AI output.</p>
      )}

      <div className="result-actions">
        <button type="button" className="whatsapp-button" onClick={() => void share()}>
          <MessageCircleMore size={18} />
          Share on WhatsApp
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => downloadImage(result.outputUrl, "designer-room-preview.jpg")}
        >
          <Download size={18} />
          Download
        </button>
        <button type="button" className="secondary-button" onClick={onStartAgain}>
          <RefreshCcw size={18} />
          Start again
        </button>
      </div>
    </section>
  );
};

function without(current: Set<ValidationField>, field: ValidationField) {
  const next = new Set(current);
  next.delete(field);
  return next;
}
