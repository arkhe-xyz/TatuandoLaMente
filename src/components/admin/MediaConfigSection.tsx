"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { SiteConfigLanding } from "@/lib/types/domain";

interface MediaConfigSectionProps {
  config: SiteConfigLanding;
  onConfigUpdated: (next: SiteConfigLanding) => void;
}

export function MediaConfigSection({
  config,
  onConfigUpdated,
}: MediaConfigSectionProps) {
  const [logoVideoUrl, setLogoVideoUrl] = useState(config.logoVideoUrl);
  const [videoPilarUrl, setVideoPilarUrl] = useState(config.videoPilarUrl);
  const [videoPilarTitle, setVideoPilarTitle] = useState(config.videoPilarTitle);
  const [videoMatrizUrl, setVideoMatrizUrl] = useState(config.videoMatrizUrl);
  const [videoMatrizTitle, setVideoMatrizTitle] = useState(config.videoMatrizTitle);
  const [thankYouHeadline, setThankYouHeadline] = useState(config.thankYouHeadline);
  const [thankYouMessage, setThankYouMessage] = useState(config.thankYouMessage);
  const [youtubeChannelUrl, setYoutubeChannelUrl] = useState(
    config.youtubeChannelUrl
  );
  const [instagram, setInstagram] = useState(config.socialLinks.instagram);
  const [youtube, setYoutube] = useState(config.socialLinks.youtube);
  const [tiktok, setTiktok] = useState(config.socialLinks.tiktok);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setLogoVideoUrl(config.logoVideoUrl);
    setVideoPilarUrl(config.videoPilarUrl);
    setVideoPilarTitle(config.videoPilarTitle);
    setVideoMatrizUrl(config.videoMatrizUrl);
    setVideoMatrizTitle(config.videoMatrizTitle);
    setThankYouHeadline(config.thankYouHeadline);
    setThankYouMessage(config.thankYouMessage);
    setYoutubeChannelUrl(config.youtubeChannelUrl);
    setInstagram(config.socialLinks.instagram);
    setYoutube(config.socialLinks.youtube);
    setTiktok(config.socialLinks.tiktok);
  }, [config]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const res = await adminFetch<{ config: SiteConfigLanding }>("/api/config", {
        method: "PATCH",
        body: JSON.stringify({
          logoVideoUrl: logoVideoUrl.trim(),
          videoPilarUrl: videoPilarUrl.trim(),
          videoPilarTitle: videoPilarTitle.trim(),
          videoMatrizUrl: videoMatrizUrl.trim(),
          videoMatrizTitle: videoMatrizTitle.trim(),
          thankYouHeadline: thankYouHeadline.trim(),
          thankYouMessage: thankYouMessage.trim(),
          youtubeChannelUrl: youtubeChannelUrl.trim(),
          socialLinks: {
            instagram: instagram.trim(),
            youtube: youtube.trim(),
            tiktok: tiktok.trim(),
          },
        }),
      });
      onConfigUpdated(res.config);
      setStatusMessage("Cambios guardados y publicados en vivo.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "No se pudieron guardar los cambios."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[56rem] space-y-10">
      <div>
        <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
          CONTENIDO EN VIVO
        </p>
        <h2 className="section-heading mb-3 text-[var(--ink-light)]">
          Videos, agradecimiento y redes
        </h2>
        <p className="text-sm text-[var(--ink-light-muted)]">
          Todas las URLs deben usar https:// válido. Los cambios se reflejan automáticamente en tatuandolamente.ink.
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-2 md:grid-cols-2">
        <div className="field-group">
          <label htmlFor="cfg-logo-video" className="field-label">
            Logo Video (URL MP4 / WebM)
          </label>
          <input
            id="cfg-logo-video"
            type="url"
            maxLength={500}
            placeholder="https://..."
            value={logoVideoUrl}
            onChange={(e) => setLogoVideoUrl(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-yt-channel" className="field-label">
            Canal oficial de YouTube
          </label>
          <input
            id="cfg-yt-channel"
            type="url"
            maxLength={500}
            placeholder="https://www.youtube.com/@..."
            value={youtubeChannelUrl}
            onChange={(e) => setYoutubeChannelUrl(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-video-pilar" className="field-label">
            Video Pilar de YouTube (URL)
          </label>
          <input
            id="cfg-video-pilar"
            type="url"
            maxLength={500}
            placeholder="https://www.youtube.com/watch?v=..."
            value={videoPilarUrl}
            onChange={(e) => setVideoPilarUrl(e.target.value)}
            className="field-input"
          />
          {config.videoPilarId ? (
            <span className="text-xs text-[var(--ink-light-muted)]">
              ID detectado actualmente: {config.videoPilarId}
            </span>
          ) : null}
        </div>

        <div className="field-group">
          <label htmlFor="cfg-video-pilar-title" className="field-label">
            Título del Video Pilar
          </label>
          <input
            id="cfg-video-pilar-title"
            type="text"
            required
            maxLength={140}
            value={videoPilarTitle}
            onChange={(e) => setVideoPilarTitle(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-video-matriz" className="field-label">
            Video Matriz de YouTube (URL)
          </label>
          <input
            id="cfg-video-matriz"
            type="url"
            maxLength={500}
            placeholder="https://www.youtube.com/watch?v=..."
            value={videoMatrizUrl}
            onChange={(e) => setVideoMatrizUrl(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-video-matriz-title" className="field-label">
            Título del Video Matriz
          </label>
          <input
            id="cfg-video-matriz-title"
            type="text"
            required
            maxLength={140}
            value={videoMatrizTitle}
            onChange={(e) => setVideoMatrizTitle(e.target.value)}
            className="field-input"
          />
        </div>
      </div>

      <div className="border-t border-[var(--hairline-light)] pt-8">
        <div className="field-group">
          <label htmlFor="cfg-thanks-head" className="field-label">
            Encabezado de agradecimiento (Wishlist)
          </label>
          <input
            id="cfg-thanks-head"
            type="text"
            required
            maxLength={120}
            value={thankYouHeadline}
            onChange={(e) => setThankYouHeadline(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-thanks-msg" className="field-label">
            Mensaje en pantalla después del registro
          </label>
          <textarea
            id="cfg-thanks-msg"
            required
            maxLength={400}
            value={thankYouMessage}
            onChange={(e) => setThankYouMessage(e.target.value)}
            className="field-textarea"
          />
        </div>
      </div>

      <div className="grid gap-x-10 gap-y-2 border-t border-[var(--hairline-light)] pt-8 md:grid-cols-3">
        <div className="field-group">
          <label htmlFor="cfg-ig" className="field-label">
            Instagram
          </label>
          <input
            id="cfg-ig"
            type="url"
            maxLength={500}
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-yt" className="field-label">
            YouTube
          </label>
          <input
            id="cfg-yt"
            type="url"
            maxLength={500}
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="cfg-tt" className="field-label">
            TikTok
          </label>
          <input
            id="cfg-tt"
            type="url"
            maxLength={500}
            value={tiktok}
            onChange={(e) => setTiktok(e.target.value)}
            className="field-input"
          />
        </div>
      </div>

      {errorMessage ? (
        <p role="status" aria-live="polite" className="field-error">
          {errorMessage}
        </p>
      ) : null}

      {statusMessage ? (
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium text-[var(--accent-gold)]"
        >
          {statusMessage}
        </p>
      ) : null}

      <button type="submit" disabled={saving} className="cta-gold">
        {saving ? "Guardando..." : "Guardar cambios en vivo"}
      </button>
    </form>
  );
}
