import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import {
  User,
  Upload,
  Check,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  ArrowLeft,
  Camera
} from 'lucide-react';
import { Link } from 'react-router-dom';

const SAMPLE_AVATARS = [
  {
    id: 'avatar-1',
    label: 'Sarah (Editorial Author)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-2',
    label: 'David (Director)',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-3',
    label: 'Maya (Researcher)',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-4',
    label: 'Elena (Systems Architect)',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-5',
    label: 'Marcus (Lead Engineer)',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-6',
    label: 'Aisha (Design Technologist)',
    url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-7',
    label: 'Julian (Software Craftsman)',
    url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-8',
    label: 'Chloe (Cloud Strategist)',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-9',
    label: 'Kenji (Kernel Developer)',
    url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'avatar-10',
    label: 'Priya (Data Lead)',
    url: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80'
  }
];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  // Initial avatar selection
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(user?.avatarUrl || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [name, setName] = useState(user?.name || '');

  // File upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  // Status feedback
  const [activeTab, setActiveTab] = useState('gallery'); // 'gallery' | 'upload'
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Handle sample avatar click
  const handleSelectSample = (url) => {
    setSelectedAvatarUrl(url);
    setSelectedFile(null);
    setFilePreview(null);
    setErrorMessage('');
    setSuccessMessage('');
  };

  // Handle local file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage('');
    setSuccessMessage('');

    // Validate MIME type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Invalid file format. Please upload a JPG, JPEG, PNG, or WebP image.');
      return;
    }

    // Validate size limit: 5 MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorMessage('The selected file exceeds 5 MB. Please select a smaller image.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setFilePreview(objectUrl);
    setSelectedAvatarUrl(objectUrl);
  };

  const handleCancel = () => {
    setSelectedAvatarUrl(user?.avatarUrl || '');
    setSelectedFile(null);
    setFilePreview(null);
    setBio(user?.bio || '');
    setName(user?.name || '');
    setErrorMessage('');
    setSuccessMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      let updatedUser = null;

      if (selectedFile) {
        // Upload from device
        const uploadRes = await authService.uploadAvatar(selectedFile);
        if (!uploadRes.success) {
          throw new Error(uploadRes.message || 'Failed to upload image.');
        }
        updatedUser = uploadRes.user;

        // Also update bio or name if changed
        if (bio !== (user?.bio || '') || name !== (user?.name || '')) {
          const profileRes = await authService.updateProfile({ name, bio });
          if (profileRes.success) {
            updatedUser = profileRes.user;
          }
        }
      } else {
        // Update with selected sample avatar URL (or existing)
        const profileRes = await authService.updateProfile({
          name,
          bio,
          avatarUrl: selectedAvatarUrl
        });
        if (!profileRes.success) {
          throw new Error(profileRes.message || 'Failed to update profile.');
        }
        updatedUser = profileRes.user;
      }

      updateUser(updatedUser);
      setSelectedFile(null);
      setFilePreview(null);
      setSuccessMessage('Profile and picture updated successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      console.error('[Profile Update Error]', err);
      const msg = err.response?.data?.message || err.message || 'Failed to save changes.';
      setErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Preview target image URL
  const currentPreviewUrl = filePreview || selectedAvatarUrl || user?.avatarUrl;

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Navigation Breadcrumb / Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-night-700">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/dashboard"
                className="text-xs font-medium text-ink-500 dark:text-night-400 hover:text-editorial-accent flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Author Dashboard</span>
              </Link>
            </div>
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-ink-900 dark:text-night-100">
              Profile & Account Settings
            </h1>
            <p className="text-xs sm:text-sm text-ink-500 dark:text-night-400 mt-0.5">
              Customize your editorial byline, bio, and author profile photograph.
            </p>
          </div>
        </div>

        {/* Feedback Alerts */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Profile Card & Avatar Section */}
        <div className="bg-white dark:bg-night-850 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-xs overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-stone-100 dark:border-night-700 flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Live Profile Image Preview */}
            <div className="relative group shrink-0">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white dark:border-night-700 shadow-md bg-stone-100 dark:bg-night-800">
                <img
                  src={currentPreviewUrl}
                  alt={user?.name || 'Profile Avatar'}
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="absolute bottom-1 right-1 p-2 bg-ink-900 dark:bg-editorial-accent text-white rounded-full shadow-md hover:bg-editorial-accent transition-colors cursor-pointer"
                title="Upload new photo"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Overview */}
            <div className="flex-1 text-center sm:text-left space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-editorial-accent bg-orange-50 dark:bg-editorial-accent/15 px-2 py-0.5 rounded border border-orange-200/60 dark:border-editorial-accent/30">
                {user?.role}
              </span>
              <h2 className="font-serif font-bold text-xl text-ink-900 dark:text-night-100 mt-1">
                {user?.name}
              </h2>
              <p className="text-xs text-ink-500 dark:text-night-400 font-mono">{user?.email}</p>
              <p className="text-xs text-ink-600 dark:text-night-300 pt-1 leading-relaxed max-w-lg">
                {user?.bio || 'No editorial bio added yet. Add a short description below.'}
              </p>
            </div>
          </div>

          {/* Change Profile Picture Methods */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-stone-100 dark:border-night-700">
              <div>
                <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-night-100">
                  Change Profile Picture
                </h3>
                <p className="text-xs text-ink-500 dark:text-night-400">
                  Select a curated editorial avatar or upload your own photo.
                </p>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center gap-1 bg-stone-100 dark:bg-night-800 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('gallery')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === 'gallery'
                      ? 'bg-white dark:bg-night-700 text-ink-900 dark:text-night-100 font-semibold shadow-xs'
                      : 'text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-night-100'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Sample Avatars</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === 'upload'
                      ? 'bg-white dark:bg-night-700 text-ink-900 dark:text-night-100 font-semibold shadow-xs'
                      : 'text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-night-100'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload from Device</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Option 1: Sample Avatar Gallery */}
            {activeTab === 'gallery' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <p className="text-xs text-ink-600 dark:text-night-300">
                  Select an editorial persona from our diverse avatar collection:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {SAMPLE_AVATARS.map((sample) => {
                    const isSelected = selectedAvatarUrl === sample.url && !selectedFile;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectSample(sample.url)}
                        className={`group relative rounded-2xl p-2 transition-all cursor-pointer border text-left flex flex-col items-center ${
                          isSelected
                            ? 'border-editorial-accent bg-orange-50/50 dark:bg-editorial-accent/10 ring-2 ring-editorial-accent'
                            : 'border-stone-200 dark:border-night-700 hover:border-stone-300 dark:hover:border-night-600 bg-white dark:bg-night-800 hover:bg-stone-50 dark:hover:bg-night-750'
                        }`}
                      >
                        <div className="w-16 h-16 rounded-full overflow-hidden mb-2 border border-stone-200 dark:border-night-700">
                          <img
                            src={sample.url}
                            alt={sample.label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-ink-800 dark:text-night-200 text-center line-clamp-1">
                          {sample.label.split(' ')[0]}
                        </span>
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-editorial-accent text-white flex items-center justify-center shadow-xs">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Option 2: Upload from Device */}
            {activeTab === 'upload' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-stone-300 dark:border-night-700 hover:border-editorial-accent dark:hover:border-editorial-accent rounded-2xl p-8 text-center bg-stone-50/50 dark:bg-night-800/50 hover:bg-orange-50/30 dark:hover:bg-night-800 transition-colors cursor-pointer"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-full bg-white dark:bg-night-750 text-editorial-accent border border-stone-200 dark:border-night-700 flex items-center justify-center mx-auto mb-3 shadow-xs">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-ink-900 dark:text-night-100 mb-1">
                    Click to browse or drop an image file
                  </p>
                  <p className="text-xs text-ink-500 dark:text-night-400">
                    Supports JPG, JPEG, PNG, or WebP. Maximum size: 5 MB.
                  </p>
                </div>

                {selectedFile && (
                  <div className="p-3 bg-stone-100 dark:bg-night-800 rounded-xl border border-stone-200 dark:border-night-700 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <ImageIcon className="w-4 h-4 text-editorial-accent shrink-0" />
                      <span className="font-medium text-ink-900 dark:text-night-100 truncate">{selectedFile.name}</span>
                      <span className="text-ink-400 dark:text-night-400">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setFilePreview(null);
                        setSelectedAvatarUrl(user?.avatarUrl || '');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="text-red-600 dark:text-red-400 hover:underline shrink-0 ml-2"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Byline / Bio Inputs */}
            <div className="pt-6 border-t border-stone-100 dark:border-night-700 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-900 dark:text-night-100">
                Author Byline Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1">
                    Account Role (Read-only)
                  </label>
                  <input
                    type="text"
                    value={user?.role || ''}
                    disabled
                    className="w-full px-3 py-2 text-sm bg-stone-100 dark:bg-night-800 border border-stone-200 dark:border-night-700 rounded-xl text-ink-500 dark:text-night-400 cursor-not-allowed uppercase font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1">
                  Author Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell readers about your engineering background, publications, or research interests..."
                  className="w-full p-3 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent resize-y"
                  maxLength={300}
                />
                <p className="text-[11px] text-ink-400 dark:text-night-400 mt-0.5 text-right">
                  {bio.length} / 300 characters
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t border-stone-100 dark:border-night-700 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 bg-stone-100 dark:bg-night-800 hover:bg-stone-200 dark:hover:bg-night-750 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-2.5 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-amber-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
