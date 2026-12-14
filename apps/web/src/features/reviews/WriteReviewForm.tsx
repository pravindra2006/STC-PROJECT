import {
  createStorefrontReviewSchema,
  STOREFRONT_REVIEW_LIMITS,
  type StorefrontReview,
} from "@repo/shared";
import clsx from "clsx";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import {
  uploadStorefrontReviewMedia,
  useSubmitStorefrontReviewMutation,
} from "@/features/storefront";
import { ApiError } from "@/lib/api/errors";
import { compressImageForUpload } from "@/lib/image-compression";
import { ReviewCard } from "./ReviewCard";
import styles from "./WriteReviewForm.module.css";

interface WriteReviewFormProps {
  productId?: string;
  subjectLabel: string;
  defaultOpen?: boolean;
  hideCollapsedTrigger?: boolean;
  onRequestClose?: () => void;
  onSubmitted?: (review: StorefrontReview) => void;
}

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string; previewUrl: string; file: File }
  | {
      status: "uploaded";
      fileName: string;
      sizeLabel: string;
      previewUrl: string;
      url: string;
    }
  | { status: "invalid"; error: string }
  | { status: "failed"; error: string; file: File; previewUrl: string };

const STAR_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Loved it",
};

const USERNAME_PATTERN = /^[\p{L}\p{N} ._-]+$/u;

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function WriteReviewForm({
  productId,
  subjectLabel,
  defaultOpen = false,
  hideCollapsedTrigger = false,
  onRequestClose,
  onSubmitted,
}: WriteReviewFormProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [username, setUsername] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState<{
    username: boolean;
    rating: boolean;
    message: boolean;
  }>({ username: false, rating: false, message: false });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>({ status: "idle" });
  const [publishedReview, setPublishedReview] = useState<StorefrontReview | null>(
    null,
  );
  const [serverError, setServerError] = useState<{
    kind: "rate-limit" | "error" | "invalid";
    message: string;
  } | null>(null);

  const usernameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submitMutation = useSubmitStorefrontReviewMutation();

  const trimmedName = username.trim();
  const trimmedMsg = message.trim();

  // Live validation states
  const usernameError = (() => {
    if (!touched.username && !submitAttempted) return "";
    if (trimmedName.length === 0) return "Please enter your name.";
    if (trimmedName.length < STOREFRONT_REVIEW_LIMITS.USERNAME_MIN) {
      return `Name must be at least ${STOREFRONT_REVIEW_LIMITS.USERNAME_MIN} characters.`;
    }
    if (trimmedName.length > STOREFRONT_REVIEW_LIMITS.USERNAME_MAX) {
      return `Name cannot exceed ${STOREFRONT_REVIEW_LIMITS.USERNAME_MAX} characters (${trimmedName.length}/${STOREFRONT_REVIEW_LIMITS.USERNAME_MAX}).`;
    }
    if (/https?:\/\//i.test(trimmedName)) {
      return "Links are not allowed in names.";
    }
    if (!USERNAME_PATTERN.test(trimmedName)) {
      return "Use letters, numbers, spaces, dots, hyphens, or underscores only.";
    }
    return "";
  })();

  const isUsernameValid =
    trimmedName.length >= STOREFRONT_REVIEW_LIMITS.USERNAME_MIN &&
    trimmedName.length <= STOREFRONT_REVIEW_LIMITS.USERNAME_MAX &&
    USERNAME_PATTERN.test(trimmedName) &&
    !/https?:\/\//i.test(trimmedName);

  const ratingError = (() => {
    if (!touched.rating && !submitAttempted) return "";
    if (rating < STOREFRONT_REVIEW_LIMITS.STARS_MIN) {
      return "Please select a star rating from 1 to 5.";
    }
    return "";
  })();

  const msgLen = message.length;
  const isMessageOverLimit = msgLen > STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX;
  const isMessageNearLimit =
    !isMessageOverLimit && msgLen >= STOREFRONT_REVIEW_LIMITS.MESSAGE_WARN_THRESHOLD;

  const messageError = (() => {
    if (isMessageOverLimit) {
      const overBy = msgLen - STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX;
      return `Over character limit by ${overBy} character${overBy === 1 ? "" : "s"}. Trim to ${STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX} or fewer.`;
    }
    if (!touched.message && !submitAttempted) return "";
    if (trimmedMsg.length === 0) return "Please write your review message.";
    if (trimmedMsg.length < STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN) {
      return `Please share at least ${STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN} characters (${STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN - trimmedMsg.length} more needed).`;
    }
    return "";
  })();

  const isMessageValid =
    !isMessageOverLimit &&
    trimmedMsg.length >= STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN;

  const validationIssues: string[] = [];
  if (submitAttempted) {
    if (ratingError) validationIssues.push(ratingError);
    if (usernameError) validationIssues.push(usernameError);
    if (messageError) validationIssues.push(messageError);
    if (uploadState.status === "uploading") {
      validationIssues.push("Wait for the attached photo to finish uploading.");
    }
    if (uploadState.status === "invalid" || uploadState.status === "failed") {
      validationIssues.push("Fix or remove the invalid photo attachment.");
    }
  }

  const runFileUpload = async (file: File) => {
    const allowedExt = STOREFRONT_REVIEW_LIMITS.ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
      file.name.toLowerCase().endsWith(ext),
    );
    const allowedMime =
      !file.type ||
      STOREFRONT_REVIEW_LIMITS.ALLOWED_IMAGE_MIME_TYPES.some(
        (mime) => mime === file.type.toLowerCase(),
      );

    if (!allowedExt && !allowedMime) {
      setUploadState({
        status: "invalid",
        error: `"${file.name}" is not a supported image. Use JPG, PNG, WEBP, or AVIF.`,
      });
      return;
    }
    if (file.size <= 0) {
      setUploadState({
        status: "invalid",
        error: `"${file.name}" appears to be empty.`,
      });
      return;
    }
    if (file.size > STOREFRONT_REVIEW_LIMITS.MAX_IMAGE_BYTES) {
      setUploadState({
        status: "invalid",
        error: `${formatBytes(file.size)} exceeds the 5.0 MB maximum size limit.`,
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setUploadState({
      status: "uploading",
      fileName: file.name,
      previewUrl,
      file,
    });

    try {
      const compressedFile = await compressImageForUpload(file, {
        maxWidthOrHeight: 1600,
        maxSizeMB: 0.9,
      });
      const uploaded = await uploadStorefrontReviewMedia(compressedFile, productId);
      setUploadState({
        status: "uploaded",
        fileName: compressedFile.name,
        sizeLabel: formatBytes(compressedFile.size),
        previewUrl,
        url: uploaded.url,
      });
    } catch (err) {
      const errMsg =
        err instanceof ApiError && err.status === 429
          ? "Too many uploads right now. Please wait a moment."
          : "Photo upload didn't go through. Please check your connection and try again.";
      setUploadState({
        status: "failed",
        error: errMsg,
        file,
        previewUrl,
      });
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      void runFileUpload(file);
    }
  };

  const resetAll = () => {
    setUsername("");
    setRating(0);
    setHoverRating(0);
    setMessage("");
    setTouched({ username: false, rating: false, message: false });
    setSubmitAttempted(false);
    setUploadState({ status: "idle" });
    setServerError(null);
    setPublishedReview(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setTouched({ username: true, rating: true, message: true });
    setServerError(null);

    if (uploadState.status === "uploading") return;
    if (uploadState.status === "invalid" || uploadState.status === "failed") return;

    const payload = {
      ...(productId ? { productId } : {}),
      authorName: username,
      rating,
      body: message,
      mediaUrls: uploadState.status === "uploaded" ? [uploadState.url] : [],
    };

    const parsed = createStorefrontReviewSchema.safeParse(payload);
    if (!parsed.success) {
      if (rating < 1) {
        return;
      }
      if (!isUsernameValid) {
        usernameRef.current?.focus();
        return;
      }
      if (!isMessageValid) {
        messageRef.current?.focus();
        return;
      }
      setServerError({
        kind: "invalid",
        message: "Please check your name, star rating, and review message before posting.",
      });
      return;
    }

    try {
      const created = await submitMutation.mutateAsync(parsed.data);
      setPublishedReview(created);
      onSubmitted?.(created);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setServerError({
          kind: "rate-limit",
          message: "You've posted several reviews recently. Please wait a bit before trying again.",
        });
        return;
      }
      if (err instanceof ApiError && err.status === 422) {
        setServerError({
          kind: "invalid",
          message: "Please keep your name and message clear without links or special symbols.",
        });
        return;
      }
      setServerError({
        kind: "error",
        message: "We could not publish your review right now. Your text is safe—please try again.",
      });
    }
  };

  if (!isOpen) {
    if (hideCollapsedTrigger) return null;
    return (
      <div className={styles.composerWrap}>
        <div className={styles.triggerRow}>
          <p className={styles.triggerCopy}>
            <strong>Used {subjectLabel}?</strong>
            <span>
              Share your experience (up to {STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX}{" "}
              characters) and an optional photo.
            </span>
          </p>
          <button
            type="button"
            className={styles.openBtn}
            onClick={() => {
              resetAll();
              setIsOpen(true);
            }}
          >
            Write a review
          </button>
        </div>
      </div>
    );
  }

  if (publishedReview) {
    return (
      <div className={styles.composerWrap}>
        <StateBanner
          variant="success"
          prominence="exaggerated"
          title="Review published! Thank you for sharing your experience."
          description={`Your ${publishedReview.rating}-star review for ${subjectLabel} is now live below.`}
          actionLabel="Write another review"
          onAction={() => resetAll()}
          secondaryActionLabel="Done"
          onSecondaryAction={() => {
            resetAll();
            setIsOpen(false);
            onRequestClose?.();
          }}
        />
        <div style={{ marginTop: 12 }}>
          <ReviewCard
            variant="highlight"
            review={{
              id: publishedReview.id,
              username: publishedReview.authorName,
              userInitial: publishedReview.authorName.trim().charAt(0).toUpperCase() || "S",
              rating: publishedReview.rating,
              message: publishedReview.title
                ? `${publishedReview.title} — ${publishedReview.body}`
                : publishedReview.body,
              attachedImageUrl: publishedReview.mediaUrls[0] ?? null,
              attachedImageAlt:
                publishedReview.mediaUrls.length > 0
                  ? `${publishedReview.authorName} photo`
                  : null,
              isVerified: publishedReview.isVerifiedPurchase,
              productLabel: publishedReview.productName,
            }}
          />
        </div>
      </div>
    );
  }

  const displayedStar = hoverRating || rating;

  return (
    <div className={styles.composerWrap}>
      <form className={styles.formCard} noValidate onSubmit={(e) => void handleSubmit(e)}>
        <div className={styles.formHeader}>
          <h3 className={styles.formTitle}>Review {subjectLabel}</h3>
          <button
            type="button"
            className={styles.cancelBtn}
            disabled={submitMutation.isPending}
            onClick={() => {
              setIsOpen(false);
              onRequestClose?.();
            }}
          >
            Cancel
          </button>
        </div>

        {validationIssues.length > 0 ? (
          <StateBanner
            variant="invalid"
            prominence="exaggerated"
            title={`Please review ${validationIssues.length} field issue${validationIssues.length === 1 ? "" : "s"} before submitting`}
            description={validationIssues.join(" ")}
          />
        ) : null}

        {serverError ? (
          <StateBanner
            variant={serverError.kind === "rate-limit" ? "warning" : "error"}
            prominence="exaggerated"
            title={
              serverError.kind === "rate-limit"
                ? "Slow down — submission limit reached"
                : "Could not publish your review"
            }
            description={serverError.message}
            actionLabel={serverError.kind === "error" ? "Retry" : undefined}
            onAction={
              serverError.kind === "error"
                ? () => {
                    const fakeEvent = {
                      preventDefault: () => {},
                    } as FormEvent;
                    void handleSubmit(fakeEvent);
                  }
                : undefined
            }
          />
        ) : null}

        {/* Stars */}
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <span className={styles.label} id="review-stars-label">
              Your rating *
            </span>
            {rating > 0 ? (
              <span className={styles.statePillValid}>
                {rating} / 5 ({STAR_LABELS[rating]})
              </span>
            ) : (
              <span className={styles.statePillNormal}>Required</span>
            )}
          </div>
          <div
            role="radiogroup"
            aria-labelledby="review-stars-label"
            className={clsx(
              styles.starGroup,
              ratingError && styles.starGroupInvalid,
              rating > 0 && styles.starGroupValid,
            )}
            onMouseLeave={() => setHoverRating(0)}
          >
            {[1, 2, 3, 4, 5].map((starValue) => {
              const active = starValue <= displayedStar;
              return (
                <button
                  key={starValue}
                  type="button"
                  role="radio"
                  aria-checked={rating === starValue}
                  aria-label={`${starValue} star${starValue === 1 ? "" : "s"} — ${STAR_LABELS[starValue]}`}
                  className={clsx(styles.starBtn, active && styles.starBtnActive)}
                  disabled={submitMutation.isPending}
                  onMouseEnter={() => setHoverRating(starValue)}
                  onClick={() => {
                    setRating(starValue);
                    setTouched((prev) => ({ ...prev, rating: true }));
                  }}
                >
                  ★
                </button>
              );
            })}
            <span className={styles.starMeaning}>
              {displayedStar > 0 ? STAR_LABELS[displayedStar] : "Tap stars to rate"}
            </span>
          </div>
          {ratingError ? <p className={styles.fieldError}>{ratingError}</p> : null}
        </div>

        {/* Username */}
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label htmlFor="review-username-input" className={styles.label}>
              Your name *
            </label>
            {usernameError ? (
              <span className={styles.statePillExceeded}>
                {trimmedName.length} / {STOREFRONT_REVIEW_LIMITS.USERNAME_MAX}
              </span>
            ) : isUsernameValid ? (
              <span className={styles.statePillValid}>✓ Valid</span>
            ) : (
              <span className={styles.statePillNormal}>
                {trimmedName.length} / {STOREFRONT_REVIEW_LIMITS.USERNAME_MAX}
              </span>
            )}
          </div>
          <input
            ref={usernameRef}
            id="review-username-input"
            type="text"
            maxLength={STOREFRONT_REVIEW_LIMITS.USERNAME_MAX + 10}
            value={username}
            placeholder="e.g., Ananya Sharma"
            disabled={submitMutation.isPending}
            aria-invalid={Boolean(usernameError)}
            className={clsx(
              styles.input,
              usernameError && styles.controlInvalid,
              !usernameError && isUsernameValid && styles.controlValid,
            )}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
          />
          {usernameError ? (
            <p className={styles.fieldError}>{usernameError}</p>
          ) : (
            <p className={styles.fieldHint}>
              Shown publicly alongside your review (2–40 characters).
            </p>
          )}
        </div>

        {/* Message with strict size limit */}
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label htmlFor="review-message-input" className={styles.label}>
              Your review message *
            </label>
            {isMessageOverLimit ? (
              <span className={styles.statePillExceeded}>
                Over limit ({msgLen}/{STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX})
              </span>
            ) : isMessageNearLimit ? (
              <span className={styles.statePillWarning}>
                {STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX - msgLen} left ({msgLen}/
                {STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX})
              </span>
            ) : isMessageValid && touched.message ? (
              <span className={styles.statePillValid}>
                ✓ {msgLen}/{STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX}
              </span>
            ) : (
              <span className={styles.statePillNormal}>
                {msgLen}/{STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX}
              </span>
            )}
          </div>
          <textarea
            ref={messageRef}
            id="review-message-input"
            value={message}
            placeholder={`How does ${subjectLabel} feel in your daily ritual? (10–${STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX} characters)`}
            disabled={submitMutation.isPending}
            aria-invalid={Boolean(messageError)}
            className={clsx(
              styles.textarea,
              messageError && styles.controlInvalid,
              !messageError && isMessageNearLimit && styles.controlWarning,
              !messageError && !isMessageNearLimit && isMessageValid && styles.controlValid,
            )}
            onChange={(e) => setMessage(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}
          />
          {messageError ? (
            <p className={styles.fieldError}>{messageError}</p>
          ) : (
            <p className={styles.fieldHint}>
              Minimum {STOREFRONT_REVIEW_LIMITS.MESSAGE_MIN} characters, maximum{" "}
              {STOREFRONT_REVIEW_LIMITS.MESSAGE_MAX} characters.
            </p>
          )}
        </div>

        {/* Optional Photo Upload */}
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <span className={styles.label}>Photo attachment (optional)</span>
            {uploadState.status === "uploaded" ? (
              <span className={styles.statePillValid}>✓ Attached</span>
            ) : (
              <span className={styles.statePillNormal}>Optional · Max 5 MB</span>
            )}
          </div>

          {uploadState.status === "uploaded" ? (
            <div className={styles.previewRow}>
              <img
                src={uploadState.previewUrl}
                alt="Uploaded review preview"
                className={styles.previewImg}
              />
              <div className={styles.previewInfo}>
                <p className={styles.previewName}>{uploadState.fileName}</p>
                <p className={styles.previewStatus}>
                  Ready to attach ({uploadState.sizeLabel})
                </p>
              </div>
              <div className={styles.previewActions}>
                <button
                  type="button"
                  className={styles.smallBtn}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Replace
                </button>
                <button
                  type="button"
                  className={styles.smallBtn}
                  onClick={() => setUploadState({ status: "idle" })}
                >
                  Remove
                </button>
              </div>
            </div>
          ) : uploadState.status === "uploading" ? (
            <div className={clsx(styles.previewRow, styles.previewUploading)}>
              <img
                src={uploadState.previewUrl}
                alt="Uploading preview"
                className={styles.previewImg}
              />
              <div className={styles.previewInfo}>
                <p className={styles.previewName}>{uploadState.fileName}</p>
                <p className={styles.fieldHint}>Uploading image safely…</p>
              </div>
            </div>
          ) : (
            <>
              <div
                className={clsx(
                  styles.dropzone,
                  isDragging && styles.dropzoneActive,
                  (uploadState.status === "invalid" ||
                    uploadState.status === "failed") &&
                    styles.dropzoneInvalid,
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif"
                  className={styles.fileInputHidden}
                  aria-label="Attach an optional review image"
                  disabled={submitMutation.isPending}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void runFileUpload(file);
                    e.target.value = "";
                  }}
                />
                <span className={styles.dropzoneTitle}>
                  Drag a photo here or click to browse
                </span>
                <span className={styles.dropzoneSub}>
                  JPG, PNG, WEBP, or AVIF up to 5 MB (optional)
                </span>
              </div>

              {uploadState.status === "invalid" ? (
                <StateBanner
                  variant="invalid"
                  prominence="exaggerated"
                  title="Attachment rejected"
                  description={uploadState.error}
                  actionLabel="Clear"
                  onAction={() => setUploadState({ status: "idle" })}
                />
              ) : null}

              {uploadState.status === "failed" ? (
                <StateBanner
                  variant="error"
                  prominence="exaggerated"
                  title="Upload failed"
                  description={uploadState.error}
                  actionLabel="Retry upload"
                  onAction={() => void runFileUpload(uploadState.file)}
                  secondaryActionLabel="Remove"
                  onSecondaryAction={() => setUploadState({ status: "idle" })}
                />
              ) : null}
            </>
          )}
        </div>

        <div className={styles.submitRow}>
          <span className={styles.fieldHint}>
            Published directly under customer reviews.
          </span>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={
              submitMutation.isPending ||
              uploadState.status === "uploading" ||
              isMessageOverLimit
            }
          >
            {submitMutation.isPending ? "Publishing review…" : "Publish review"}
          </button>
        </div>
      </form>
    </div>
  );
}
