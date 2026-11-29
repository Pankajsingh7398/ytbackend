import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi } from "../api/video.api";
import { UploadCloud, Image, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export default function Upload() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [previewThumbnail, setPreviewThumbnail] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const uploadMutation = useMutation({
    mutationFn: (formData) => videoApi.publishVideo(formData),
    onSuccess: (res) => {
      queryClient.invalidateQueries(["videos"]);
      navigate(`/watch/${res.data._id}`);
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

    if (!title.trim() || !description.trim()) {
      setErrorMessage("Title and description are required.");
      return;
    }
    if (!videoFile) {
      setErrorMessage("Please select a video file.");
      return;
    }
    if (!thumbnail) {
      setErrorMessage("Please select a thumbnail image.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("videoFile", videoFile);
    formData.append("thumbnail", thumbnail);

    uploadMutation.mutate(formData);
  };

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-8">
      <div className="border-b border-border/50 pb-4">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Upload Content to <span className="text-accent">STREAMLY</span>
        </h1>
        <p className="text-xs text-muted mt-1">
          Publish videos to your channel and share your vision with the world.
        </p>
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
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Video Media File *
          </label>
          <div className="border-2 border-dashed border-border/80 hover:border-accent/60 rounded-2xl p-8 text-center transition bg-card/40 flex flex-col items-center justify-center relative cursor-pointer">
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files[0])}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <UploadCloud className="w-10 h-10 text-accent mb-2" />
            <p className="text-sm font-semibold text-white">
              {videoFile ? videoFile.name : "Drag & drop video file or browse"}
            </p>
            <p className="text-xs text-muted mt-1">MP4, WebM or MOV up to 100MB</p>
          </div>
        </div>

        {/* Thumbnail Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Video Thumbnail *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-border/70 hover:border-accent/60 rounded-xl p-4 bg-card/40 flex flex-col items-center justify-center relative cursor-pointer min-h-[140px]">
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Image className="w-8 h-8 text-muted mb-2" />
              <p className="text-xs font-medium text-white">Upload High-Res Thumbnail</p>
              <p className="text-[10px] text-muted">PNG, JPG (16:9 ratio)</p>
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
                Thumbnail Preview
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Video Title *
          </label>
          <input
            type="text"
            placeholder="e.g. Modern Full-Stack Video App Architecture"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
          />
        </div>

        {/* Description */}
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

        {/* Submit Button */}
        <button
          type="submit"
          disabled={uploadMutation.isPending}
          className="w-full py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-bold shadow-lg shadow-accent/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {uploadMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Publishing to Cloudinary & Database...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Publish Video to STREAMLY</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
