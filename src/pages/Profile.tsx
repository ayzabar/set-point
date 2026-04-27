import { useState, useRef, useMemo } from 'react';
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { useAuthStore } from '../store/useAuthStore';
import { useProfile, useUpdateProfile, useUploadAvatar, useUserBookings } from '../api/hooks';
import { BookingHistoryCard } from './Profile/BookingHistoryCard';
import { ReviewModal } from './Profile/ReviewModal';
import { Spinner } from '../components/Spinner';
import type { UserBooking } from '../types';

type Tab = 'profile' | 'bookings';

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const { data: bookings, isLoading: bookingsLoading } = useUserBookings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [initialized, setInitialized] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
    visible: boolean;
  }>({ message: '', type: 'success', visible: false });

  // Review modal state
  const [reviewBooking, setReviewBooking] = useState<UserBooking | null>(null);

  // Populate form once profile data loads
  if (profile && !initialized) {
    setName(profile.name || '');
    setEmail(profile.email || '');
    setPhone(profile.phone || '');
    setInitialized(true);
  }

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast((p) => ({ ...p, visible: false })), 3500);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be under 5MB.', 'error');
      return;
    }

    uploadAvatar.mutate(file, {
      onSuccess: () => showToast('Photo updated successfully!', 'success'),
      onError: () => showToast('Failed to upload photo.', 'error'),
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      showToast('Name, email, and phone are required.', 'error');
      return;
    }

    if (password && password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    if (password && password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    const payload: { name: string; email: string; phone: string; password?: string } = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };
    if (password) payload.password = password;

    updateProfile.mutate(payload, {
      onSuccess: () => {
        showToast('Profile updated!', 'success');
        setPassword('');
        setConfirmPassword('');
      },
      onError: () => showToast('Failed to update profile.', 'error'),
    });
  };

  const avatarUrl = profile?.avatar_url;
  const initials = (profile?.name || user?.id || '?')
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Split bookings into upcoming vs past
  const { upcoming, past } = useMemo(() => {
    if (!bookings) return { upcoming: [], past: [] };
    const up: UserBooking[] = [];
    const pa: UserBooking[] = [];
    for (const b of bookings) {
      if (b.status === 'UPCOMING') up.push(b);
      else pa.push(b);
    }
    // Sort upcoming by soonest first, past by most recent first
    up.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    pa.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
    return { upcoming: up, past: pa };
  }, [bookings]);

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen flex flex-col">
      <TopNavBar />

      <main className="flex-1 pt-28 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <span className="font-label text-xs font-bold uppercase tracking-widest text-primary mb-2 block">
              Account Settings
            </span>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              My Profile
            </h1>
          </div>

          {/* Tab Bar */}
          <div className="flex gap-1 bg-surface-container-low rounded-xl p-1 mb-8">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 rounded-lg text-sm font-bold tracking-tight transition-all ${
                activeTab === 'profile'
                  ? 'bg-surface-container-lowest text-primary sunlight-shadow'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-lg">person</span>
                Personal Details
              </span>
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex-1 py-3 rounded-lg text-sm font-bold tracking-tight transition-all ${
                activeTab === 'bookings'
                  ? 'bg-surface-container-lowest text-primary sunlight-shadow'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-lg">calendar_month</span>
                My Bookings
                {upcoming.length > 0 && (
                  <span className="bg-primary text-on-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {upcoming.length}
                  </span>
                )}
              </span>
            </button>
          </div>

          {/* ═══ Profile Tab ═══ */}
          {activeTab === 'profile' && (
            <>
              {isLoading ? (
                <div className="flex items-center justify-center py-24">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Avatar Section */}
                  <section className="bg-surface-container-lowest rounded-2xl p-8 sunlight-shadow">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-secondary mb-6">
                      Profile Photo
                    </h2>
                    <div className="flex items-center gap-6">
                      <button
                        type="button"
                        onClick={handleAvatarClick}
                        className="relative group w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20 flex items-center justify-center bg-primary shrink-0 hover:border-primary transition-all"
                      >
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl font-black text-on-primary">
                            {initials}
                          </span>
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="material-symbols-outlined text-white text-lg">
                            photo_camera
                          </span>
                        </div>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                      <div>
                        <p className="text-sm font-bold text-on-surface">
                          {profile?.name || 'User'}
                        </p>
                        <p className="text-xs text-secondary mt-1">
                          {user?.role === 'TENANT' ? 'Club Owner' : 'Player'} Account
                        </p>
                        <button
                          type="button"
                          onClick={handleAvatarClick}
                          disabled={uploadAvatar.isPending}
                          className="mt-3 text-xs font-bold text-primary hover:underline disabled:opacity-50"
                        >
                          {uploadAvatar.isPending ? 'Uploading...' : 'Change Photo'}
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Personal Info Form */}
                  <form
                    onSubmit={handleSaveProfile}
                    className="bg-surface-container-lowest rounded-2xl p-8 sunlight-shadow space-y-6"
                  >
                    <h2 className="text-sm font-bold uppercase tracking-widest text-secondary mb-2">
                      Personal Information
                    </h2>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        placeholder="Your name"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        placeholder="you@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        placeholder="+90 555 123 4567"
                      />
                    </div>

                    <hr className="border-outline-variant" />

                    <h2 className="text-sm font-bold uppercase tracking-widest text-secondary">
                      Change Password
                    </h2>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        placeholder="Leave blank to keep current"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        placeholder="Repeat new password"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={updateProfile.isPending}
                      className="w-full bg-primary text-on-primary py-3.5 rounded-xl font-bold text-sm tracking-tight hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
                    >
                      {updateProfile.isPending && <Spinner />}
                      {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}

          {/* ═══ Bookings Tab ═══ */}
          {activeTab === 'bookings' && (
            <>
              {bookingsLoading ? (
                <div className="flex items-center justify-center py-24">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !bookings || bookings.length === 0 ? (
                <div className="text-center py-24 bg-surface-container-lowest rounded-2xl sunlight-shadow">
                  <span className="material-symbols-outlined text-6xl text-outline-variant mb-4 block">
                    calendar_month
                  </span>
                  <p className="text-lg font-bold text-on-surface mb-2">No bookings yet</p>
                  <p className="text-sm text-secondary">
                    Your upcoming and past court bookings will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Upcoming */}
                  {upcoming.length > 0 && (
                    <section>
                      <h2 className="text-sm font-bold uppercase tracking-widest text-secondary mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Upcoming ({upcoming.length})
                      </h2>
                      <div className="space-y-4">
                        {upcoming.map((b) => (
                          <BookingHistoryCard
                            key={b.id}
                            booking={b}
                            onReview={setReviewBooking}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Past */}
                  {past.length > 0 && (
                    <section>
                      <h2 className="text-sm font-bold uppercase tracking-widest text-secondary mb-4">
                        Past Bookings ({past.length})
                      </h2>
                      <div className="space-y-4">
                        {past.map((b) => (
                          <BookingHistoryCard
                            key={b.id}
                            booking={b}
                            onReview={setReviewBooking}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Review Modal */}
      {reviewBooking && (
        <ReviewModal
          open={!!reviewBooking}
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onSuccess={() => {
            setReviewBooking(null);
            showToast('Review submitted! Thanks for your feedback.', 'success');
          }}
        />
      )}

      {/* Toast */}
      <div
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl font-bold text-sm transition-all duration-300 ${
          toast.type === 'success'
            ? 'bg-primary text-on-primary'
            : 'bg-error text-on-error'
        } ${
          toast.visible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-lg">
          {toast.type === 'success' ? 'check_circle' : 'error'}
        </span>
        {toast.message}
      </div>

      <Footer />
    </div>
  );
}
