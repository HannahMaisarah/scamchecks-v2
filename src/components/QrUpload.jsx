import { useState } from "react";
import jsQR from "jsqr";
import { parseDuitNowQR } from "../lib/duitnowQr";
import Icon from "./Icon";

export default function QrUpload({ onDecoded }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, img.width, img.height);
      const code = jsQR(data.data, data.width, data.height);
      if (!code) {
        setError("This image has no readable QR code. Try a sharper photo with the whole code in frame.");
        onDecoded(null);
        return;
      }
      onDecoded(parseDuitNowQR(code.data));
    };
    img.src = url;
  };

  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-3xl border-2 border-dashed border-periwinkle bg-mist p-4 transition hover:border-blue hover:bg-sky/60">
      {preview
        ? <img src={preview} alt="Your QR code" className="h-20 w-20 rounded-2xl bg-white object-contain p-1" />
        : <span className="grid h-20 w-20 place-items-center rounded-2xl bg-white text-blue shadow-[var(--shadow-soft)]"><Icon name="qr" className="h-9 w-9" /></span>}
      <span>
        <span className="font-bold text-blue">{preview ? "Choose a different image" : "Choose a QR image"}</span>
        <span className="block text-sm text-ink/60">PNG or JPG, photo or screenshot</span>
        {error && <span role="alert" className="mt-1 block text-sm text-danger">{error}</span>}
      </span>
      <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
    </label>
  );
}
