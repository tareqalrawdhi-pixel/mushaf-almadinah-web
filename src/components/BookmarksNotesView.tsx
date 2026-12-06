import React, {useMemo, useState} from 'react';
import {Bookmark, BookOpen, Edit3, Plus, Star, Trash2} from 'lucide-react';
import {BookmarkItem, NoteItem} from '../types/quran';

interface BookmarksNotesViewProps {
  currentPage: number;
  bookmarks: BookmarkItem[];
  notes: NoteItem[];
  onOpenPage: (page: number) => void;
  onAddBookmarkForCurrentPage: () => void;
  onDeleteBookmark: (id: string) => void;
  onEditNote: (note: NoteItem) => void;
  onDeleteNote: (id: string) => void;
}

export const BookmarksNotesView: React.FC<BookmarksNotesViewProps> = ({
  currentPage,
  bookmarks,
  notes,
  onOpenPage,
  onAddBookmarkForCurrentPage,
  onDeleteBookmark,
  onEditNote,
  onDeleteNote,
}) => {
  const [tab, setTab] = useState<'bookmarks' | 'notes'>('bookmarks');

  const khatmahPin = useMemo(
    () => bookmarks.find((b) => b.isKhatmahPin) ?? null,
    [bookmarks]
  );

  const referencePage = khatmahPin?.page ?? currentPage;
  const progressPercent = Math.round((referencePage / 604) * 100);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[var(--mushaf-ink)]">
            العلامات المرجعية والملاحظات والختمة
          </h2>
          <p className="text-sm text-[var(--mushaf-secondary-ink)]">
            تابع موضع ختمتك للقرآن الكريم واحفظ علاماتك وخواطرك التدبرية محلياً مع إمكانية المزامنة.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddBookmarkForCurrentPage}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>حفظ الصفحة {currentPage}</span>
        </button>
      </div>

      {/* Khatmah Progress Card */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-surface)] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[var(--mushaf-gold-container)] flex items-center justify-center text-[var(--mushaf-gold)]">
              <Star className="w-5 h-5 fill-current" />
            </div>
            <div>
              <p className="font-bold text-base">
                {khatmahPin
                  ? `علامة الختمة: ${khatmahPin.surahName} (صفحة ${khatmahPin.page})`
                  : `تقدم القراءة الحالي: الصفحة ${currentPage} من 604`}
              </p>
              <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                تم إنجاز {progressPercent}% من صفحات المصحف الشريف
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenPage(referencePage)}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-[var(--mushaf-gold)]/60 hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[var(--mushaf-primary)]" />
            <span>متابعة القراءة (ص {referencePage})</span>
          </button>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[var(--mushaf-bg)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--mushaf-primary)] transition-all"
            style={{width: `${progressPercent}%`}}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 p-1.5 rounded-xl bg-[var(--mushaf-surface)] border border-[var(--mushaf-outline)]/60">
        <button
          type="button"
          onClick={() => setTab('bookmarks')}
          className={`flex-1 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            tab === 'bookmarks'
              ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)]'
              : 'text-[var(--mushaf-secondary-ink)] hover:text-[var(--mushaf-ink)]'
          }`}
        >
          العلامات المرجعية ({bookmarks.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('notes')}
          className={`flex-1 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            tab === 'notes'
              ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)]'
              : 'text-[var(--mushaf-secondary-ink)] hover:text-[var(--mushaf-ink)]'
          }`}
        >
          الملاحظات والتدبر ({notes.length})
        </button>
      </div>

      {tab === 'bookmarks' ? (
        bookmarks.length === 0 ? (
          <div className="rounded-2xl border border-[var(--mushaf-outline)]/60 bg-[var(--mushaf-surface)] p-10 text-center space-y-2">
            <Bookmark className="w-10 h-10 mx-auto text-[var(--mushaf-primary)] opacity-60" />
            <p className="font-bold text-base">لا توجد علامات مرجعية محفوظة بعد</p>
            <p className="text-sm text-[var(--mushaf-secondary-ink)]">
              اضغط على أيقونة العلامة في المصحف أو اضغط مطولاً على أي آية لإضافة علامة مرجعية أو علامة ختمة.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onOpenPage(bm.page)}
                  className="flex-1 min-w-0 flex items-center gap-3 text-right"
                >
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                    style={{backgroundColor: `${bm.colorHex}26`, color: bm.colorHex}}
                  >
                    {bm.isKhatmahPin ? (
                      <Star className="w-5 h-5 fill-current" />
                    ) : (
                      <Bookmark className="w-5 h-5 fill-current" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-base truncate">
                      {bm.label}
                      {bm.isKhatmahPin && (
                        <span className="text-xs font-semibold text-[var(--mushaf-gold)] mr-2">
                          · الختمة
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                      {bm.surahName} · آية {bm.ayah} · الصفحة {bm.page}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteBookmark(bm.id)}
                  aria-label="حذف العلامة"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-[var(--mushaf-outline)]/60 bg-[var(--mushaf-surface)] p-10 text-center space-y-2">
          <Edit3 className="w-10 h-10 mx-auto text-[var(--mushaf-primary)] opacity-60" />
          <p className="font-bold text-base">لا توجد ملاحظات شخصية بعد</p>
          <p className="text-sm text-[var(--mushaf-secondary-ink)]">
            اضغط على أي آية داخل المصحف واختر «إضافة ملاحظة» لتدوين فوائدك وتدبراتك.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPage(note.page)}
                  className="text-xs font-bold text-[var(--mushaf-primary)] hover:underline tabular-nums"
                >
                  {note.surahName} · آية {note.ayah} (ص {note.page})
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditNote(note)}
                    aria-label="تعديل الملاحظة"
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label="حذف الملاحظة"
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {note.title && <h4 className="font-bold text-base">{note.title}</h4>}
              <p className="text-sm leading-relaxed text-[var(--mushaf-ink)]">{note.body}</p>
              <div className="flex items-center justify-between text-xs text-[var(--mushaf-secondary-ink)] pt-1">
                <span>{note.tags || 'بدون وسوم'}</span>
                <span className="tabular-nums">
                  {new Date(note.updatedAt).toLocaleDateString('ar-EG')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
