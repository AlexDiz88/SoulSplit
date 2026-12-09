const LONG_PRESS_MS = 480;
const MOVE_CANCEL_PX = 14;

/** PNG в системный буфер (для вставки в мессенджеры / редакторы). */
export async function copyImageUrlToClipboard(url: string): Promise<boolean> {
  if (!url || typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
    return false;
  }
  try {
    const pngPromise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => ensurePngBlob(blob));

    // Promise в ClipboardItem лучше сохраняет user activation, чем await до write.
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": pngPromise }),
    ]);
    return true;
  } catch {
    try {
      const blob = await ensurePngBlob(await (await fetch(url)).blob());
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return true;
    } catch {
      return false;
    }
  }
}

async function ensurePngBlob(blob: Blob): Promise<Blob> {
  if (blob.type === "image/png") return blob;
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const png = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
  if (!png) throw new Error("toBlob");
  return png;
}

export interface LongPressCopyImageOptions {
  /** Срабатывает в момент long-press (до/во время копирования), чтобы подавить клик родителя. */
  onLongPress?: () => void;
  onCopied?: () => void;
  onFailed?: () => void;
}

/**
 * Долгое нажатие (touch) на img копирует картинку в буфер.
 * Мышь / стилус не трогаем - фича для смартфона.
 */
export function wireLongPressCopyImage(
  img: HTMLImageElement,
  options: LongPressCopyImageOptions = {},
): void {
  img.draggable = false;
  img.classList.add("icon-long-press-copy");
  img.setAttribute("aria-label", "Долгое нажатие копирует иконку");

  let timer = 0;
  let startX = 0;
  let startY = 0;
  let armed = false;

  const clearTimer = (): void => {
    window.clearTimeout(timer);
    timer = 0;
  };

  const cancel = (): void => {
    clearTimer();
    armed = false;
  };

  img.addEventListener(
    "contextmenu",
    (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    },
    { capture: true },
  );

  img.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType !== "touch") return;
    if (ev.button !== 0 && ev.button !== -1) return;
    cancel();
    armed = true;
    startX = ev.clientX;
    startY = ev.clientY;
    try {
      img.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    timer = window.setTimeout(() => {
      timer = 0;
      if (!armed) return;
      armed = false;
      options.onLongPress?.();
      const url = img.currentSrc || img.src;
      void copyImageUrlToClipboard(url).then((ok) => {
        if (ok) {
          flashCopySuccess(img);
          options.onCopied?.();
        } else {
          flashCopyFailed(img);
          options.onFailed?.();
        }
      });
    }, LONG_PRESS_MS);
  });

  img.addEventListener("pointermove", (ev) => {
    if (!armed || ev.pointerType !== "touch") return;
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (dx * dx + dy * dy > MOVE_CANCEL_PX * MOVE_CANCEL_PX) cancel();
  });

  const end = (ev: PointerEvent): void => {
    if (ev.pointerType !== "touch") return;
    cancel();
  };

  img.addEventListener("pointerup", end);
  img.addEventListener("pointercancel", end);
  img.addEventListener("lostpointercapture", cancel);
}

function flashCopySuccess(img: HTMLImageElement): void {
  img.classList.remove("icon-copy-failed");
  img.classList.remove("icon-copy-ok");
  // reflow, чтобы повторный long-press снова анимировал
  void img.offsetWidth;
  img.classList.add("icon-copy-ok");
  window.setTimeout(() => img.classList.remove("icon-copy-ok"), 520);
}

function flashCopyFailed(img: HTMLImageElement): void {
  img.classList.remove("icon-copy-ok");
  img.classList.remove("icon-copy-failed");
  void img.offsetWidth;
  img.classList.add("icon-copy-failed");
  window.setTimeout(() => img.classList.remove("icon-copy-failed"), 520);
}
