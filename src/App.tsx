import {
  Brush,
  Camera,
  CheckCircle2,
  CircleUserRound,
  Coins,
  Copy,
  CreditCard,
  Download,
  Eraser,
  FileImage,
  FolderClock,
  GalleryHorizontalEnd,
  ImagePlus,
  LoaderCircle,
  LogOut,
  Mic,
  Plus,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Undo2,
  WalletCards,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  extraReferenceLabels,
  loadingLines,
  materialCategories,
  placementPresets,
  rechargePackages,
} from "./constants";
import { cloneDraft, creditTone, emptyDraft, initialCredits, nextBalance, validateDraft } from "./domain";
import { downloadImage, imageFileToAsset, makeId } from "./image-utils";
import { imageProvider } from "./providers/image-provider";
import { openWhatsAppFallback, sharePreview } from "./share";
import type {
  AssetRole,
  CreateDraft,
  ExtraReferenceLabel,
  MaskStroke,
  NavTab,
  PreviewGroup,
  PreviewVersion,
  UploadedImage,
  ValidationIssue,
} from "./types";

const supportNumber = "+91 98765 43210";
const upiId = "designer@upi";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>("create");
  const [draft, setDraft] = useState<CreateDraft>(() => emptyDraft());
  const [credits, setCredits] = useState(initialCredits);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [recent, setRecent] = useState<PreviewGroup[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [currentResult, setCurrentResult] = useState<{ groupId: string; version: PreviewVersion } | null>(null);
  const [maskOpen, setMaskOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const issueMap = useMemo(() => new Set(issues.map((issue) => issue.field)), [issues]);
  const creditState = creditTone(credits);

  async function generatePreview(groupId?: string) {
    const nextIssues = validateDraft(draft, credits);
    setIssues(nextIssues);

    if (nextIssues.some((issue) => issue.field === "credits")) {
      setActiveTab("credits");
      setToast("Recharge credits before creating a preview.");
      return;
    }

    if (nextIssues.length > 0) {
      setToast("Complete the highlighted sections first.");
      return;
    }

    setGenerating(true);
    setLoadingIndex(0);

    const interval = window.setInterval(() => {
      setLoadingIndex((current) => Math.min(current + 1, loadingLines.length - 1));
    }, 750);

    try {
      setCredits((value) => nextBalance(value, -1));
      await wait(2800);
      const { outputUrl } = await imageProvider.generatePreview(draft);
      const now = new Date().toISOString();
      const existingGroup = groupId ? recent.find((group) => group.id === groupId) : undefined;
      const draftSnapshot = cloneDraft(draft);
      const version: PreviewVersion = {
        id: makeId("version"),
        versionNumber: existingGroup ? existingGroup.versions.length + 1 : 1,
        createdAt: now,
        status: "succeeded",
        placementPreset: draft.placementPreset,
        outputUrl,
      };

      const targetGroupId = existingGroup?.id ?? makeId("group");
      setRecent((groups) => {
        if (existingGroup) {
          return groups.map((group) =>
            group.id === existingGroup.id
              ? {
                  ...group,
                  updatedAt: now,
                  status: "succeeded",
                  placementPreset: draft.placementPreset,
                  draftSnapshot,
                  versions: [...group.versions, version],
                }
              : group,
          );
        }

        const group: PreviewGroup = {
          id: targetGroupId,
          createdAt: now,
          updatedAt: now,
          placementPreset: draft.placementPreset,
          status: "succeeded",
          draftSnapshot,
          versions: [version],
        };
        return [group, ...groups];
      });
      setCurrentResult({ groupId: targetGroupId, version });
      setToast("Preview ready.");
    } catch {
      setCredits((value) => value + 1);
      const now = new Date().toISOString();
      const failure: PreviewVersion = {
        id: makeId("failed"),
        versionNumber: 1,
        createdAt: now,
        status: "failed",
        placementPreset: draft.placementPreset,
        failureMessage: "Preview failed due to system issue. Credit returned. Try again.",
      };
      setRecent((groups) => [
        {
          id: makeId("group"),
          createdAt: now,
          updatedAt: now,
          placementPreset: draft.placementPreset,
          status: "failed",
          draftSnapshot: cloneDraft(draft),
          versions: [failure],
        },
        ...groups,
      ]);
      setToast("Preview failed due to system issue. Credit returned. Try again.");
    } finally {
      window.clearInterval(interval);
      setGenerating(false);
    }
  }

  if (!loggedIn) {
    return <LoginScreen onLogin={() => setLoggedIn(true)} />;
  }

  return (
    <div className="app-shell">
      <header className="mobile-header">
        <div>
          <p className="eyebrow">Designer</p>
          <h1>{tabTitle(activeTab)}</h1>
        </div>
        <CreditRing credits={credits} tone={creditState} onClick={() => setActiveTab("credits")} />
      </header>

      <main className="screen">
        {activeTab === "create" && (
          <CreateScreen
            draft={draft}
            setDraft={setDraft}
            issues={issueMap}
            generating={generating}
            loadingIndex={loadingIndex}
            currentResult={currentResult}
            onGenerate={() => generatePreview(currentResult?.groupId)}
            onNewPreview={() => {
              setDraft(emptyDraft());
              setCurrentResult(null);
              setIssues([]);
            }}
            onOpenMask={() => setMaskOpen(true)}
            onShareNotice={setToast}
          />
        )}
        {activeTab === "recent" && (
          <RecentScreen
            groups={recent.filter((group) => !group.deletedAt)}
            selectedGroupId={selectedGroupId}
            onSelectGroup={setSelectedGroupId}
            onDelete={(groupId) =>
              setRecent((groups) =>
                groups.map((group) => (group.id === groupId ? { ...group, deletedAt: new Date().toISOString() } : group)),
              )
            }
            onRegenerate={(group) => {
              setDraft(cloneDraft(group.draftSnapshot));
              setCurrentResult({ groupId: group.id, version: group.versions[group.versions.length - 1] });
              setActiveTab("create");
            }}
          />
        )}
        {activeTab === "credits" && <CreditsScreen credits={credits} onToast={setToast} />}
        {activeTab === "account" && (
          <AccountScreen
            onLogout={() => {
              setLoggedIn(false);
              setActiveTab("create");
            }}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />

      {maskOpen && draft.roomPhotos[0] && (
        <MaskEditor
          image={draft.roomPhotos[0]}
          strokes={draft.maskStrokes}
          onSave={(strokes) => {
            setDraft((value) => ({ ...value, maskStrokes: strokes }));
            setMaskOpen(false);
          }}
          onClose={() => setMaskOpen(false)}
        />
      )}

      {toast && (
        <button className="toast" onClick={() => setToast(null)}>
          {toast}
        </button>
      )}
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="app-logo">
          <Sparkles size={26} />
        </div>
        <p className="eyebrow">Seller PWA</p>
        <h1>Designer</h1>
        <p className="muted">Create customer-ready room previews from your phone.</p>
        <label className="field">
          <span>Mobile number</span>
          <input inputMode="tel" placeholder="+91 98765 43210" />
        </label>
        <label className="field">
          <span>4-digit PIN</span>
          <input inputMode="numeric" type="password" placeholder="1234" />
        </label>
        <button className="primary-button" onClick={onLogin}>
          Open Designer
        </button>
        <p className="tiny">MVP login is admin-approved mobile + PIN. OTP comes later.</p>
      </div>
    </div>
  );
}

function CreateScreen({
  draft,
  setDraft,
  issues,
  generating,
  loadingIndex,
  currentResult,
  onGenerate,
  onNewPreview,
  onOpenMask,
  onShareNotice,
}: {
  draft: CreateDraft;
  setDraft: React.Dispatch<React.SetStateAction<CreateDraft>>;
  issues: Set<ValidationIssue["field"]>;
  generating: boolean;
  loadingIndex: number;
  currentResult: { groupId: string; version: PreviewVersion } | null;
  onGenerate: () => void;
  onNewPreview: () => void;
  onOpenMask: () => void;
  onShareNotice: (message: string) => void;
}) {
  return (
    <div className="create-flow">
      <Section title="Room Photos" required invalid={issues.has("roomPhotos")}>
        <UploadGrid
          role="room"
          max={2}
          images={draft.roomPhotos}
          onChange={(roomPhotos) => setDraft((value) => ({ ...value, roomPhotos }))}
        />
        <p className="helper">Add the customer's room photo. A second angle is optional.</p>
      </Section>

      <Section title="Placement" required invalid={issues.has("placementPreset") || issues.has("customPlacementNote")}>
        <div className="chips">
          {placementPresets.map((preset) => (
            <button
              key={preset}
              className={draft.placementPreset === preset ? "chip active" : "chip"}
              onClick={() => setDraft((value) => ({ ...value, placementPreset: preset }))}
            >
              {preset}
            </button>
          ))}
        </div>
        {draft.placementPreset === "Other" && (
          <VoiceField
            label="Custom placement"
            value={draft.customPlacementNote}
            onChange={(customPlacementNote) => setDraft((value) => ({ ...value, customPlacementNote }))}
          />
        )}
        <div className="placement-row">
          <button className="secondary-button" disabled={!draft.roomPhotos[0]} onClick={onOpenMask}>
            <Brush size={17} />
            Mark wall
          </button>
          <span className="small-status">{draft.maskStrokes.length > 0 ? "Marked area added" : "Optional for unclear photos"}</span>
        </div>
        {draft.maskStrokes.length > 0 && <MaskPreview strokes={draft.maskStrokes} />}
      </Section>

      <Section title="Material Photos" required invalid={issues.has("materialPhotos")}>
        <UploadGrid
          role="material"
          max={2}
          images={draft.materialPhotos}
          onChange={(materialPhotos) => setDraft((value) => ({ ...value, materialPhotos }))}
        />
        <div className="chips compact">
          {materialCategories.map((category) => (
            <button
              key={category}
              className={draft.materialCategory === category ? "chip active" : "chip"}
              onClick={() =>
                setDraft((value) => ({
                  ...value,
                  materialCategory: value.materialCategory === category ? "" : category,
                }))
              }
            >
              {category}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Inspiration" optional>
        <UploadGrid
          role="inspiration"
          max={1}
          images={draft.inspiration}
          onChange={(inspiration) => setDraft((value) => ({ ...value, inspiration }))}
        />
      </Section>

      <Section title="Extra References" optional invalid={issues.has("extraReferences")}>
        <UploadGrid
          role="extra-reference"
          max={2}
          images={draft.extraReferences}
          onChange={(extraReferences) => setDraft((value) => ({ ...value, extraReferences }))}
        />
        {draft.extraReferences.map((image) => (
          <div className="reference-label" key={image.id}>
            <span>{image.name}</span>
            <select
              value={image.label ?? ""}
              onChange={(event) =>
                setDraft((value) => ({
                  ...value,
                  extraReferences: value.extraReferences.map((item) =>
                    item.id === image.id ? { ...item, label: event.target.value as ExtraReferenceLabel } : item,
                  ),
                }))
              }
            >
              <option value="">This image is for...</option>
              {extraReferenceLabels.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>
        ))}
        {draft.extraReferences.length > 0 && (
          <VoiceField
            label="Extra reference note"
            value={draft.extraReferenceNote}
            onChange={(extraReferenceNote) => setDraft((value) => ({ ...value, extraReferenceNote }))}
          />
        )}
      </Section>

      <Section title="Final Note" optional>
        <VoiceField
          label="Instruction"
          value={draft.finalNote}
          onChange={(finalNote) => setDraft((value) => ({ ...value, finalNote }))}
        />
      </Section>

      {generating && (
        <div className="generating-card">
          <LoaderCircle className="spin" size={34} />
          <strong>{loadingLines[loadingIndex]}</strong>
          <span>This keeps working even if the phone screen changes.</span>
        </div>
      )}

      {currentResult && <ResultCard version={currentResult.version} onGenerate={onGenerate} onNewPreview={onNewPreview} onToast={onShareNotice} />}

      <div className="sticky-action">
        <button className="primary-button" disabled={generating} onClick={onGenerate}>
          <Sparkles size={18} />
          {currentResult ? "Regenerate" : "Create Preview"}
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
  required,
  optional,
  invalid,
}: {
  title: string;
  children: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  invalid?: boolean;
}) {
  return (
    <section className={invalid ? "section-card invalid" : "section-card"}>
      <div className="section-head">
        <h2>{title}</h2>
        {required && <span className="required-pill">Required</span>}
        {optional && <span className="optional-pill">Optional</span>}
      </div>
      {children}
    </section>
  );
}

function UploadGrid({
  role,
  max,
  images,
  onChange,
}: {
  role: AssetRole;
  max: number;
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
}) {
  async function addFiles(files: FileList | null) {
    if (!files) return;
    const available = max - images.length;
    const nextFiles = Array.from(files).slice(0, available);
    const assets = await Promise.all(nextFiles.map((file) => imageFileToAsset(file, role)));
    onChange([...images, ...assets]);
  }

  return (
    <div className="upload-wrap">
      <div className="thumbnail-row">
        {images.map((image) => (
          <div className="thumb" key={image.id}>
            <img src={image.previewUrl} alt={image.name} />
            <button
              aria-label={`Remove ${image.name}`}
              onClick={() => onChange(images.filter((item) => item.id !== image.id))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {images.length < max && <div className="empty-thumb"><ImagePlus size={22} /></div>}
      </div>
      <div className="upload-buttons">
        <FileButton label="Camera" icon={<Camera size={15} />} capture onFiles={addFiles} />
        <FileButton label="Gallery" icon={<GalleryHorizontalEnd size={15} />} onFiles={addFiles} />
        <FileButton label="Files" icon={<FileImage size={15} />} onFiles={addFiles} />
      </div>
      <p className="tiny">{images.length}/{max} added</p>
    </div>
  );
}

function FileButton({
  label,
  icon,
  capture,
  onFiles,
}: {
  label: string;
  icon: React.ReactNode;
  capture?: boolean;
  onFiles: (files: FileList | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <button className="file-button" onClick={() => inputRef.current?.click()}>
        {icon}
        {label}
      </button>
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept="image/*"
        capture={capture ? "environment" : undefined}
        multiple
        onChange={(event) => {
          onFiles(event.target.files);
          event.currentTarget.value = "";
        }}
      />
    </>
  );
}

function VoiceField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [listening, setListening] = useState(false);
  const supported = typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  function startListening() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onChange(value ? `${value} ${transcript}` : transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  return (
    <label className="voice-field">
      <span>{label}</span>
      <div>
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} />
        <button type="button" disabled={!supported} className={listening ? "mic-button active" : "mic-button"} onClick={startListening}>
          <Mic size={16} />
        </button>
      </div>
    </label>
  );
}

function ResultCard({
  version,
  onGenerate,
  onNewPreview,
  onToast,
}: {
  version: PreviewVersion;
  onGenerate: () => void;
  onNewPreview: () => void;
  onToast: (message: string) => void;
}) {
  if (!version.outputUrl) return null;

  async function share() {
    if (!version.outputUrl) return;
    const result = await sharePreview(version.outputUrl);
    if (result === "fallback") {
      await downloadImage(version.outputUrl, "designer-preview.jpg");
      openWhatsAppFallback();
      onToast("Image downloaded, message copied, and WhatsApp opened.");
    }
  }

  return (
    <section className="result-card">
      <div className="section-head">
        <h2>Preview Ready</h2>
        <span className="success-pill">Saved</span>
      </div>
      <img src={version.outputUrl} alt="Generated room preview" />
      <div className="result-actions">
        <button className="whatsapp-button" onClick={share}>
          <Send size={17} />
          WhatsApp Share
        </button>
        <button className="secondary-button" onClick={() => downloadImage(version.outputUrl!, "designer-preview.jpg")}>
          <Download size={17} />
          Download
        </button>
        <button className="secondary-button" onClick={onGenerate}>
          <RotateCcw size={17} />
          Regenerate
        </button>
        <button className="secondary-button" onClick={onNewPreview}>
          <Plus size={17} />
          New Preview
        </button>
      </div>
    </section>
  );
}

function RecentScreen({
  groups,
  selectedGroupId,
  onSelectGroup,
  onDelete,
  onRegenerate,
}: {
  groups: PreviewGroup[];
  selectedGroupId: string | null;
  onSelectGroup: (id: string | null) => void;
  onDelete: (id: string) => void;
  onRegenerate: (group: PreviewGroup) => void;
}) {
  const selected = groups.find((group) => group.id === selectedGroupId);

  if (selected) {
    return (
      <div className="stack">
        <button className="text-button" onClick={() => onSelectGroup(null)}>
          Back to recent
        </button>
        <div className="detail-head">
          <div>
            <h2>{selected.placementPreset || "Preview"}</h2>
            <p>{new Date(selected.updatedAt).toLocaleString()}</p>
          </div>
          <button className="secondary-button slim" onClick={() => onRegenerate(selected)}>
            <RotateCcw size={15} />
            Regenerate
          </button>
        </div>
        <div className="version-list">
          {selected.versions.map((version) => (
            <article className="version-card" key={version.id}>
              {version.outputUrl ? <img src={version.outputUrl} alt={`Version ${version.versionNumber}`} /> : <div className="failed-box">Failed</div>}
              <div>
                <strong>Version {version.versionNumber}</strong>
                <span>{version.status}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="empty-state">
        <FolderClock size={34} />
        <h2>No recent previews yet</h2>
        <p>Your generated images will stay here for 30 days.</p>
      </div>
    );
  }

  return (
    <div className="recent-grid">
      {groups.map((group) => {
        const latest = group.versions[group.versions.length - 1];
        return (
          <article className="recent-card" key={group.id}>
            <button className="recent-image" onClick={() => onSelectGroup(group.id)}>
              {latest.outputUrl ? <img src={latest.outputUrl} alt={group.placementPreset || "Recent preview"} /> : <span>Failed</span>}
            </button>
            <div className="recent-meta">
              <strong>{group.placementPreset || "Preview"}</strong>
              <span>{new Date(group.updatedAt).toLocaleDateString()}</span>
              <span className={group.status === "succeeded" ? "success-text" : "danger-text"}>{group.status}</span>
            </div>
            <div className="recent-actions">
              <button onClick={() => onRegenerate(group)}>
                <RotateCcw size={14} />
              </button>
              <button onClick={() => onDelete(group.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function CreditsScreen({ credits, onToast }: { credits: number; onToast: (message: string) => void }) {
  return (
    <div className="stack">
      <section className="wallet-card">
        <WalletCards size={28} />
        <div>
          <p>Credit balance</p>
          <strong>{credits} previews</strong>
        </div>
      </section>
      <section className="section-card">
        <div className="section-head">
          <h2>Recharge Packages</h2>
          <span className="optional-pill">Manual UPI</span>
        </div>
        <div className="package-list">
          {rechargePackages.map((item) => (
            <article className="package-card" key={item.amount}>
              <span>{item.label}</span>
              <strong>Rs {item.amount}</strong>
              <p>{item.credits} credits</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section-card">
        <div className="section-head">
          <h2>Pay by UPI</h2>
          <CreditCard size={18} />
        </div>
        <div className="upi-box">UPI QR</div>
        <button
          className="secondary-button"
          onClick={() => {
            navigator.clipboard?.writeText(upiId).catch(() => undefined);
            onToast("UPI ID copied.");
          }}
        >
          <Copy size={16} />
          {upiId}
        </button>
        <a
          className="primary-button link-button"
          href={`https://wa.me/${supportNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi, I want to recharge Designer credits.")}`}
          target="_blank"
          rel="noreferrer"
        >
          <Share2 size={17} />
          Request recharge on WhatsApp
        </a>
      </section>
      <section className="section-card">
        <h2>FAQ</h2>
        <p className="muted">Credits roll over. A technical failure returns the credit. A successful generated image consumes the credit.</p>
      </section>
    </div>
  );
}

function AccountScreen({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="stack">
      <section className="account-card">
        <CircleUserRound size={32} />
        <div>
          <h2>Royal Walls</h2>
          <p>Pune, Maharashtra</p>
        </div>
      </section>
      <a className="secondary-button link-button" href={`https://wa.me/${supportNumber.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">
        <Share2 size={17} />
        Support WhatsApp
      </a>
      <button className="secondary-button" onClick={onLogout}>
        <LogOut size={17} />
        Logout
      </button>
      <p className="tiny">Designer MVP v0.1.0</p>
    </div>
  );
}

function MaskEditor({
  image,
  strokes,
  onSave,
  onClose,
}: {
  image: UploadedImage;
  strokes: MaskStroke[];
  onSave: (strokes: MaskStroke[]) => void;
  onClose: () => void;
}) {
  const [localStrokes, setLocalStrokes] = useState<MaskStroke[]>(strokes);
  const [currentStroke, setCurrentStroke] = useState<MaskStroke | null>(null);
  const [zoom, setZoom] = useState(1);

  function pointFromEvent(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  return (
    <div className="mask-modal">
      <div className="mask-toolbar">
        <button onClick={onClose}>
          <X size={18} />
        </button>
        <strong>Mark wall area</strong>
        <button onClick={() => onSave(localStrokes)}>
          <CheckCircle2 size={18} />
        </button>
      </div>
      <div className="mask-canvas" style={{ transform: `scale(${zoom})` }}>
        <img src={image.previewUrl} alt="Room to mark" />
        <svg
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setCurrentStroke({ id: makeId("stroke"), points: [pointFromEvent(event)] });
          }}
          onPointerMove={(event) => {
            if (!currentStroke) return;
            setCurrentStroke({ ...currentStroke, points: [...currentStroke.points, pointFromEvent(event)] });
          }}
          onPointerUp={() => {
            if (!currentStroke) return;
            setLocalStrokes((value) => [...value, currentStroke]);
            setCurrentStroke(null);
          }}
        >
          {[...localStrokes, ...(currentStroke ? [currentStroke] : [])].map((stroke) => (
            <polyline key={stroke.id} points={stroke.points.map((point) => `${point.x},${point.y}`).join(" ")} />
          ))}
        </svg>
      </div>
      <div className="mask-actions">
        <button className="secondary-button slim" onClick={() => setLocalStrokes((value) => value.slice(0, -1))}>
          <Undo2 size={15} />
          Undo
        </button>
        <button className="secondary-button slim" onClick={() => setLocalStrokes([])}>
          <Eraser size={15} />
          Clear
        </button>
        <label className="zoom-control">
          Zoom
          <input min="1" max="2.2" step="0.1" type="range" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
        </label>
      </div>
    </div>
  );
}

function MaskPreview({ strokes }: { strokes: MaskStroke[] }) {
  return (
    <div className="mask-preview">
      <Brush size={14} />
      {strokes.length} marked stroke{strokes.length === 1 ? "" : "s"} will guide the AI.
    </div>
  );
}

function CreditRing({ credits, tone, onClick }: { credits: number; tone: "green" | "orange" | "red"; onClick: () => void }) {
  const fill = Math.min(100, Math.max(0, (credits / 15) * 100));
  return (
    <button className={`credit-ring ${tone}`} style={{ "--fill": `${fill}%` } as React.CSSProperties} onClick={onClick}>
      <Coins size={16} />
      <span>{credits}</span>
    </button>
  );
}

function BottomNav({ activeTab, onChange }: { activeTab: NavTab; onChange: (tab: NavTab) => void }) {
  const items: Array<{ tab: NavTab; label: string; icon: React.ReactNode }> = [
    { tab: "create", label: "Create", icon: <Sparkles size={18} /> },
    { tab: "recent", label: "Recent", icon: <FolderClock size={18} /> },
    { tab: "credits", label: "Credits", icon: <Coins size={18} /> },
    { tab: "account", label: "Account", icon: <CircleUserRound size={18} /> },
  ];

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button key={item.tab} className={activeTab === item.tab ? "active" : ""} onClick={() => onChange(item.tab)}>
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

function tabTitle(tab: NavTab) {
  switch (tab) {
    case "create":
      return "Create Preview";
    case "recent":
      return "Recent Images";
    case "credits":
      return "Credits";
    case "account":
      return "Account";
  }
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
