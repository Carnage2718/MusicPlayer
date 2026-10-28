
import { useRef, useState, useEffect } from "react"
import {
  Camera,
  Images,
  File as FileIcon,
  Clipboard,
  X
} from "lucide-react"
import "./ImageActionMenu.css"

export default function ImageActionMenu({
  children,
  onImageSelect,
  className = "",
  label = "画像を選択"
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState("")

  const cameraRef = useRef(null)
  const photoRef = useRef(null)
  const fileRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return

    const handleOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false)
        setError("")
      }
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        setError("")
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isOpen])

  const selectImage = (file) => {
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("画像ファイルを選択してください")
      return
    }

    setError("")
    setIsOpen(false)
    onImageSelect?.(file)
  }

  
  const handlePaste = async () => {
    setError("")

    try {
      if (!window.isSecureContext) {
        throw new Error(
          "安全な接続ではありません。localhost または HTTPS で開いてください。"
        )
      }

      if (!navigator.clipboard?.read) {
        throw new Error(
          "このブラウザは画像クリップボードの読み取りに対応していません。"
        )
      }

      const clipboardItems = await navigator.clipboard.read()

      console.log("[Image Paste] clipboard items:", clipboardItems.length)

      for (const item of clipboardItems) {
        console.log("[Image Paste] available types:", item.types)

        const imageType = item.types.find((type) =>
          type.toLowerCase().startsWith("image/")
        )

        if (!imageType) continue

        const blob = await item.getType(imageType)

        if (!blob.size) {
          console.warn("[Image Paste] Empty image data:", imageType)
          continue
        }

        const extension = imageType.split("/")[1] || "png"

        const file = new File(
          [blob],
          `pasted-image.${extension}`,
          { type: imageType }
        )

        console.log("[Image Paste] image found:", {
          type: file.type,
          size: file.size
        })

        selectImage(file)
        return
      }

      throw new Error(
        "クリップボード内に画像データがありません。画像自体をコピーしてください。"
      )
    } catch (error) {
      console.error("[Image Paste] failed:", {
        name: error.name,
        message: error.message,
        error
      })

      if (error.name === "NotAllowedError") {
        setError(
          "クリップボードの読み取りが拒否されました。ブラウザの権限を確認してください。"
        )
      } else {
        setError(
          `画像を読み取れませんでした: ${error.message || error.name || "不明なエラー"}`
        )
      }
    }
  }


  const openMenu = (event) => {
    event.stopPropagation()
    setError("")
    setIsOpen((current) => !current)
  }

  const openPicker = (ref) => {
    setError("")
    ref.current?.click()
  }

  return (
    <div
      className={`image-action-menu ${className}`}
      ref={menuRef}
    >
      <div
        className="image-action-trigger"
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={openMenu}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            setIsOpen((current) => !current)
          }
        }}
      >
        {children || (
          <button
            type="button"
            className="image-action-default-trigger"
            onClick={(event) => {
              event.stopPropagation()
              setIsOpen((current) => !current)
            }}
          >
            <Images size={20} />
            <span>{label}</span>
          </button>
        )}
      </div>

      {isOpen && (
        <div
          className="image-action-panel"
          role="dialog"
          aria-label="画像の選択方法"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="image-action-header">
            <span>画像を追加</span>

            <button
              type="button"
              className="image-action-close"
              aria-label="閉じる"
              onClick={() => setIsOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="image-action-grid">
            <button
              type="button"
              className="image-action-item"
              onClick={() => openPicker(cameraRef)}
            >
              <Camera size={23} />
              <span>カメラ</span>
            </button>

            <button
              type="button"
              className="image-action-item"
              onClick={() => openPicker(photoRef)}
            >
              <Images size={23} />
              <span>写真</span>
            </button>

            <button
              type="button"
              className="image-action-item"
              onClick={() => openPicker(fileRef)}
            >
              <FileIcon size={23} />
              <span>ファイル</span>
            </button>

            <button
              type="button"
              className="image-action-item image-action-paste"
              onClick={handlePaste}
            >
              <Clipboard size={23} />
              <span>貼り付け</span>
            </button>
          </div>

          {error && (
            <p className="image-action-error" role="status">
              {error}
            </p>
          )}
        </div>
      )}

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(event) => {
          selectImage(event.target.files?.[0])
          event.target.value = ""
        }}
      />

      <input
        ref={photoRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          selectImage(event.target.files?.[0])
          event.target.value = ""
        }}
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          selectImage(event.target.files?.[0])
          event.target.value = ""
        }}
      />
    </div>
  )
}
