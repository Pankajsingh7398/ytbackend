import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi } from "../api/video.api";
import {
  UploadCloud,
  Image,
  CheckCircle,
  AlertCircle,
  Loader2,
  Zap,
  Film,
  Music,
  Hash,
} from "lucide-react";

export default function Upload() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  // Content type: "video" or "short"
  const [contentType, setContentType] = useState(
    searchParams.get("type") === "short" ? "short" : "video"
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [soundTitle, setSoundTitle] = useState("Original Audio");
  const [tags, setTags] = useState("#shorts, #streamly");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [previewThumbnail, setPreviewThumbnail] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (searchParams.get("type") === "short") {
      setContentType("short");
    }
  }, [searchParams]);

  const uploadMutation = useMutation({
    mutationFn: (formData) => videoApi.publishVideo(formData),
    onSuccess: (res) => {
      queryClient.invalidateQueries(["videos"]);
      queryClient.invalidateQueries(["shortsFeed"]);
      if (contentType === "short") {
        navigate("/shorts");
      } else {
        navigate(`/watch/${res.data._id}`);
      }
    },
    onError: (err) => {
      setErrorMessage(err?.message || "Failed to upload video to Cloudinary");
    },
  });

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      setPreviewThumbnail(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Title is required.");
      return;
    }
    if (contentType === "video" && !description.trim()) {
      setErrorMessage("Description is required for regular videos.");
      return;
    }
    if (!videoFile) {
      setErrorMessage("Please select a video file.");
      return;
    }
    if (contentType === "video" && !thumbnail) {
      setErrorMessage("Please select a thumbnail image for regular videos.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description || title);
    formData.append("videoFile", videoFile);
    formData.append("isShort", contentType === "short" ? "true" : "false");

    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }

    if (contentType === "short") {
      formData.append("soundTitle", soundTitle || "Original Audio");
      formData.append("tags", tags);
    }

    uploadMutation.mutate(formData);
  };

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-8">
      {/* Page Header */}
      <div className="border-b border-border/50 pb-4">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Create & Upload to <span className="text-accent">STREAMLY</span>
        </h1>
        <p className="text-xs text-muted mt-1">
          Publish horizontal 4K videos or drop vertical viral Shorts to your community.
        </p>

        {/* Format Selector Tabs */}
        <div className="flex gap-3 mt-5">
          <button
            type="button"
            onClick={() => setContentType("video")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition shadow-lg ${
              contentType === "video"
                ? "bg-accent text-white shadow-accent/25"
                : "bg-card border border-border text-muted hover:text-white"
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Standard Video (16:9)</span>
          </button>

          <button
            type="button"
            onClick={() => setContentType("short")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition shadow-lg ${
              contentType === "short"
                ? "bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-pink-500/25"
                : "bg-card border border-border text-muted hover:text-white"
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Viral Short / Reel (9:16)</span>
            <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full uppercase ml-1">
              HOT
            </span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Video File Dropzone */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center justify-between">
            <span>{contentType === "short" ? "Vertical Video Media File (Max 60s) *" : "Video Media File *"}</span>
            {contentType === "short" && (
              <span className="text-pink-400 text-[10px] font-bold">Auto 9:16 Fit</span>
            )}
          </label>
          <div className="border-2 border-dashed border-border/80 hover:border-accent/60 rounded-2xl p-8 text-center transition bg-card/40 flex flex-col items-center justify-center relative cursor-pointer">
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files[0])}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {contentType === "short" ? (
              <Zap className="w-10 h-10 text-pink-500 mb-2 animate-pulse" />
            ) : (
              <UploadCloud className="w-10 h-10 text-accent mb-2" />
            )}
            <p className="text-sm font-semibold text-white">
              {videoFile ? videoFile.name : "Drag & drop video file or browse"}
            </p>
            <p className="text-xs text-muted mt-1">MP4, WebM or MOV up to 100MB</p>
          </div>
        </div>

        {/* Thumbnail Selector (Optional for Shorts!) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Thumbnail {contentType === "short" ? "(Optional for Shorts)" : "*"}
            </label>
            {contentType === "short" && (
              <span className="text-[10px] text-accent">Auto-snapshot generated if left blank</span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-border/70 hover:border-accent/60 rounded-xl p-4 bg-card/40 flex flex-col items-center justify-center relative cursor-pointer min-h-[140px]">
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Image className="w-8 h-8 text-muted mb-2" />
              <p className="text-xs font-medium text-white">Upload Custom Thumbnail</p>
              <p className="text-[10px] text-muted">
                {contentType === "short" ? "PNG, JPG (9:16 or square)" : "PNG, JPG (16:9 ratio)"}
              </p>
            </div>

            {previewThumbnail ? (
              <div className="aspect-video rounded-xl overflow-hidden border border-accent/40 bg-card relative">
                <img
                  src={previewThumbnail}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video rounded-xl border border-dashed border-border/40 flex items-center justify-center text-xs text-muted">
                {contentType === "short" ? "✨ Auto-captured frame" : "Thumbnail Preview"}
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            {contentType === "short" ? "Short Caption / Title *" : "Video Title *"}
          </label>
          <input
            type="text"
            placeholder={
              contentType === "short"
                ? "e.g. Wait for the drop! 🤯 #trending #viral"
                : "e.g. Modern Full-Stack Video App Architecture"
            }
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
          />
        </div>

        {/* Short specific: Sound Title & Hashtags */}
        {contentType === "short" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-pink-500" />
                <span>Audio Track Name</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Original Audio, Drake - Hotline Bling"
                value={soundTitle}
                onChange={(e) => setSoundTitle(e.target.value)}
                className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-pink-500" />
                <span>Tags / Hashtags</span>
              </label>
              <input
                type="text"
                placeholder="#shorts, #dance, #comedy"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
              />
            </div>
          </div>
        ) : (
          /* Video Description for Regular Videos */
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Video Description *
            </label>
            <textarea
              rows={4}
              placeholder="Tell your viewers what your video is about..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted resize-none"
            />
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={uploadMutation.isPending}
          className={`w-full py-3.5 rounded-xl text-white text-sm font-bold shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer ${
            contentType === "short"
              ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-pink-500/25"
              : "bg-accent hover:bg-accent-hover shadow-accent/25"
          }`}
        >
          {uploadMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Uploading to Cloudinary & Publishing...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>{contentType === "short" ? "Drop Short to Feed 🔥" : "Publish Video to STREAMLY"}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
