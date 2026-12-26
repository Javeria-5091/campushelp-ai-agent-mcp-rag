import {
  BookMarked,
  Calculator,
  CalendarCheck,
  Plus,
  SendHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

type ToolTab = 'gpa' | 'attendance' | 'fine';

interface CourseRow {
  id: number;
  name: string;
  credits: string;
  grade: string;
}

interface QuickToolsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSendPrompt: (prompt: string) => void;
  isLoading: boolean;
  hasMessages: boolean;
  onClearChat: () => void;
}

const GRADE_OPTIONS = [
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'C-',
  'D+',
  'D',
  'F',
] as const;

const ITEM_TYPES = [
  { value: 'general book', label: 'General book', plural: 'general books' },
  { value: 'reference book', label: 'Reference book', plural: 'reference books' },
  { value: 'reserve book', label: 'Reserve book', plural: 'reserve books' },
  { value: 'textbook', label: 'Textbook', plural: 'textbooks' },
  {
    value: 'journal or periodical',
    label: 'Journal / Periodical',
    plural: 'journals or periodicals',
  },
] as const;

const inputClass =
  'w-full rounded-lg border border-[#c8d5cc] bg-[#ffffff] px-3 py-2 text-[14px] text-[#0f2a20] placeholder:text-[#6e8579] transition-colors focus:border-[#b8770f] focus:outline-none focus:ring-1 focus:ring-[#b8770f]/35 dark:border-[#234d3b] dark:bg-[#081711] dark:text-[#f2efe8] dark:placeholder:text-[#6f8c7d] dark:focus:border-[#e0a334] dark:focus:ring-[#e0a334]/35';

const labelClass =
  'block text-[12px] font-medium text-[#2d4c3e] dark:text-[#b4c8bc] mb-1';

const submitBtnClass =
  'inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#e0a334] px-4 text-[14px] font-semibold text-[#081711] transition-colors duration-150 hover:bg-[#edb44a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbfaf6] disabled:cursor-not-allowed disabled:bg-[#d5dfd8] disabled:text-[#627a6d] dark:focus-visible:ring-[#f5cc78] dark:focus-visible:ring-offset-[#0b1f17] dark:disabled:bg-[#1e4233] dark:disabled:text-[#7c9788] whitespace-nowrap';

export function QuickToolsSidebar({
  isOpen,
  onClose,
  onSendPrompt,
  isLoading,
  hasMessages,
  onClearChat,
}: QuickToolsSidebarProps) {
  const [activeTab, setActiveTab] = useState<ToolTab>('gpa');

  // GPA Calculator state
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: 1, name: '', credits: '3', grade: 'A' },
    { id: 2, name: '', credits: '3', grade: 'B+' },
    { id: 3, name: '', credits: '4', grade: 'A-' },
  ]);
  const [nextCourseId, setNextCourseId] = useState(4);
  const [currentGpa, setCurrentGpa] = useState('');
  const [completedCredits, setCompletedCredits] = useState('');
  const [gpaError, setGpaError] = useState('');

  // Attendance form state
  const [attended, setAttended] = useState('20');
  const [totalClasses, setTotalClasses] = useState('30');
  const [attendanceCourse, setAttendanceCourse] = useState('');
  const [attendanceError, setAttendanceError] = useState('');

  // Late Fine form state
  const [daysOverdue, setDaysOverdue] = useState('5');
  const [itemCount, setItemCount] = useState('1');
  const [itemType, setItemType] = useState<string>(ITEM_TYPES[0].value);
  const [itemTitle, setItemTitle] = useState('');
  const [fineError, setFineError] = useState('');

  const updateCourse = (id: number, field: keyof Omit<CourseRow, 'id'>, value: string) => {
    setCourses((prev) =>
      prev.map((course) => (course.id === id ? { ...course, [field]: value } : course))
    );
    if (gpaError) setGpaError('');
  };

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      { id: nextCourseId, name: '', credits: '3', grade: 'B' },
    ]);
    setNextCourseId((n) => n + 1);
  };

  const removeCourse = (id: number) => {
    setCourses((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };

  const handleGpaSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const validCourses = courses.map((course, index) => ({
      ...course,
      creditNum: Number(course.credits),
      label: course.name.trim() || `Course ${index + 1}`,
    }));

    if (
      validCourses.length === 0 ||
      validCourses.some((c) => !Number.isFinite(c.creditNum) || c.creditNum <= 0)
    ) {
      setGpaError('Enter credit hours greater than 0 for every course.');
      return;
    }

    const hasCurrentGpa = currentGpa.trim() !== '';
    const hasCompletedCredits = completedCredits.trim() !== '';
    if (hasCurrentGpa !== hasCompletedCredits) {
      setGpaError('Enter both current GPA and completed credits, or leave both blank.');
      return;
    }

    const courseList = validCourses
      .map(
        (c) =>
          `${c.label} (${c.creditNum} ${c.creditNum === 1 ? 'credit' : 'credits'}, grade ${c.grade})`
      )
      .join(', ');

    let sentence: string;
    if (hasCurrentGpa && hasCompletedCredits) {
      const gpaNum = Number(currentGpa);
      const prevCreditsNum = Number(completedCredits);
      if (!Number.isFinite(gpaNum) || gpaNum < 0 || gpaNum > 4.0) {
        setGpaError('Current GPA must be between 0.0 and 4.0.');
        return;
      }
      if (!Number.isFinite(prevCreditsNum) || prevCreditsNum < 0) {
        setGpaError('Completed credits must be 0 or higher.');
        return;
      }
      sentence = `Calculate my cumulative GPA. My current GPA is ${gpaNum} with ${prevCreditsNum} completed credits, and this semester's courses are: ${courseList}.`;
    } else {
      sentence = `Calculate my GPA for the following courses: ${courseList}.`;
    }

    setGpaError('');
    onSendPrompt(sentence);
    onClose();
  };

  const handleAttendanceSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const attendedNum = Number(attended);
    const totalNum = Number(totalClasses);

    if (
      attended.trim() === '' ||
      totalClasses.trim() === '' ||
      !Number.isInteger(attendedNum) ||
      !Number.isInteger(totalNum)
    ) {
      setAttendanceError('Enter whole numbers for classes attended and total classes.');
      return;
    }
    if (totalNum <= 0) {
      setAttendanceError('Total classes held must be at least 1.');
      return;
    }
    if (attendedNum < 0 || attendedNum > totalNum) {
      setAttendanceError('Classes attended must be between 0 and total classes.');
      return;
    }

    const course = attendanceCourse.trim();
    const sentence = course
      ? `In ${course}, I attended ${attendedNum} out of ${totalNum} classes. What is my attendance percentage and can I sit in the final exam?`
      : `I attended ${attendedNum} out of ${totalNum} classes. What is my attendance percentage and can I sit in the final exam?`;

    setAttendanceError('');
    onSendPrompt(sentence);
    onClose();
  };

  const handleFineSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const daysNum = Number(daysOverdue);
    const countNum = Number(itemCount);

    if (daysOverdue.trim() === '' || !Number.isInteger(daysNum) || daysNum < 1) {
      setFineError('Days overdue must be a whole number of at least 1.');
      return;
    }
    if (itemCount.trim() === '' || !Number.isInteger(countNum) || countNum < 1) {
      setFineError('Number of items must be a whole number of at least 1.');
      return;
    }

    const selectedType =
      ITEM_TYPES.find((t) => t.value === itemType) ?? ITEM_TYPES[0];
    const typeLabel = countNum === 1 ? selectedType.value : selectedType.plural;
    const title = itemTitle.trim();
    const titlePart = title ? ` ("${title}")` : '';
    const verb = countNum === 1 ? 'is' : 'are';
    const dayWord = daysNum === 1 ? 'day' : 'days';

    const sentence = `What is the library late fine for ${countNum} ${typeLabel}${titlePart} that ${verb} ${daysNum} ${dayWord} overdue?`;

    setFineError('');
    onSendPrompt(sentence);
    onClose();
  };

  const tabs: { id: ToolTab; label: string; icon: typeof Calculator }[] = [
    { id: 'gpa', label: 'GPA', icon: Calculator },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'fine', label: 'Late Fine', icon: BookMarked },
  ];

  const sidebarContent = (
    <aside
      aria-label="Quick tools"
      className="flex h-full w-full flex-col border-r border-[#d4dfd7] bg-[#fbfaf6] dark:border-[#1e4233]/90 dark:bg-[#0b1f17]"
    >
      {/* Sidebar Heading */}
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#d4dfd7] px-4 py-3.5 dark:border-[#1e4233]/80">
        <div>
          <h2 className="font-display text-[17px] font-semibold leading-tight text-[#0f2a20] dark:text-[#faf8f2]">
            Quick Tools
          </h2>
          <p className="mt-0.5 text-[12px] text-[#4b6659] dark:text-[#9cb3a6]">
            Send structured questions straight to chat.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#d4dfd7] text-[#355446] transition-colors hover:border-[#b8770f]/50 hover:text-[#0f2a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] lg:hidden dark:border-[#1e4233] dark:text-[#9cb3a6] dark:hover:border-[#e0a334]/50 dark:hover:text-[#faf8f2] dark:focus-visible:ring-[#e0a334]"
          aria-label="Close quick tools sidebar"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Segmented Tool Selector */}
      <div className="shrink-0 px-4 pt-3.5">
        <div
          className="grid grid-cols-3 gap-1 rounded-xl border border-[#d4dfd7] bg-[#edf1ec] p-1 dark:border-[#1e4233] dark:bg-[#081711]"
          role="tablist"
          aria-label="Quick tool forms"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] dark:focus-visible:ring-[#e0a334] ${
                  active
                    ? 'bg-[#ffffff] text-[#0f2a20] shadow-xs dark:bg-[#143527] dark:text-[#f5cc78]'
                    : 'text-[#446153] hover:text-[#0f2a20] dark:text-[#9cb3a6] dark:hover:text-[#f2efe8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tool Form */}
      <div className="chat-scroll flex-1 overflow-y-auto px-4 py-4">
        {activeTab === 'gpa' && (
          <form onSubmit={handleGpaSubmit} className="flex flex-col gap-4" noValidate>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#0f2a20] dark:text-[#f2efe8]">
                  Courses
                </span>
                <span className="text-[12px] text-[#4b6659] tabular-nums dark:text-[#8ea699]">
                  {courses.length} {courses.length === 1 ? 'course' : 'courses'}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {courses.map((course, index) => (
                  <div
                    key={course.id}
                    className="rounded-xl border border-[#d4dfd7] bg-[#f4f6f2] p-2.5 dark:border-[#1e4233] dark:bg-[#0e261c]/80"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Course ${index + 1} name`}
                        placeholder={`Course ${index + 1} (optional)`}
                        value={course.name}
                        onChange={(e) =>
                          updateCourse(course.id, 'name', e.target.value)
                        }
                        className={inputClass}
                      />
                      {courses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCourse(course.id)}
                          aria-label={`Remove course ${index + 1}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#567063] transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] dark:text-[#8ea699] dark:hover:bg-red-950/60 dark:hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor={`credits-${course.id}`}
                          className="mb-0.5 block text-[11px] font-medium text-[#4b6659] dark:text-[#9cb3a6]"
                        >
                          Credits
                        </label>
                        <input
                          id={`credits-${course.id}`}
                          type="number"
                          min="0.5"
                          step="0.5"
                          value={course.credits}
                          onChange={(e) =>
                            updateCourse(course.id, 'credits', e.target.value)
                          }
                          className={`${inputClass} tabular-nums`}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`grade-${course.id}`}
                          className="mb-0.5 block text-[11px] font-medium text-[#4b6659] dark:text-[#9cb3a6]"
                        >
                          Grade
                        </label>
                        <select
                          id={`grade-${course.id}`}
                          value={course.grade}
                          onChange={(e) =>
                            updateCourse(course.id, 'grade', e.target.value)
                          }
                          className={inputClass}
                        >
                          {GRADE_OPTIONS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addCourse}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#b6c7bc] px-3 py-2 text-[13px] font-medium text-[#2d4c3e] transition-colors hover:border-[#b8770f] hover:text-[#8a5808] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] dark:border-[#2a5945] dark:text-[#b4c8bc] dark:hover:border-[#e0a334] dark:hover:text-[#f5cc78]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add course
              </button>
            </div>

            <div className="border-t border-[#d4dfd7] pt-3.5 dark:border-[#1e4233]/80">
              <p className="mb-2 text-[12px] font-medium text-[#4b6659] dark:text-[#9cb3a6]">
                Cumulative GPA (optional)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="current-gpa" className={labelClass}>
                    Current GPA
                  </label>
                  <input
                    id="current-gpa"
                    type="number"
                    min="0"
                    max="4"
                    step="0.01"
                    placeholder="e.g. 3.4"
                    value={currentGpa}
                    onChange={(e) => {
                      setCurrentGpa(e.target.value);
                      if (gpaError) setGpaError('');
                    }}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="completed-credits" className={labelClass}>
                    Prior credits
                  </label>
                  <input
                    id="completed-credits"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="e.g. 45"
                    value={completedCredits}
                    onChange={(e) => {
                      setCompletedCredits(e.target.value);
                      if (gpaError) setGpaError('');
                    }}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>
            </div>

            {gpaError && (
              <p
                role="alert"
                className="text-[12px] font-medium text-red-700 dark:text-red-300"
              >
                {gpaError}
              </p>
            )}

            <button type="submit" disabled={isLoading} className={submitBtnClass}>
              <span>Calculate GPA</span>
              <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        )}

        {activeTab === 'attendance' && (
          <form
            onSubmit={handleAttendanceSubmit}
            className="flex flex-col gap-3.5"
            noValidate
          >
            <div>
              <h3 className="text-[13px] font-semibold text-[#0f2a20] dark:text-[#f2efe8]">
                Attendance Eligibility
              </h3>
              <p className="mt-0.5 text-[12px] leading-relaxed text-[#4b6659] dark:text-[#9cb3a6]">
                Ask whether you meet the final exam attendance requirement.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="classes-attended" className={labelClass}>
                  Classes attended
                </label>
                <input
                  id="classes-attended"
                  type="number"
                  min="0"
                  step="1"
                  value={attended}
                  onChange={(e) => {
                    setAttended(e.target.value);
                    if (attendanceError) setAttendanceError('');
                  }}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor="total-classes" className={labelClass}>
                  Total classes
                </label>
                <input
                  id="total-classes"
                  type="number"
                  min="1"
                  step="1"
                  value={totalClasses}
                  onChange={(e) => {
                    setTotalClasses(e.target.value);
                    if (attendanceError) setAttendanceError('');
                  }}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="attendance-course" className={labelClass}>
                Course name (optional)
              </label>
              <input
                id="attendance-course"
                type="text"
                placeholder="e.g. Data Structures"
                value={attendanceCourse}
                onChange={(e) => setAttendanceCourse(e.target.value)}
                className={inputClass}
              />
            </div>

            {attendanceError && (
              <p
                role="alert"
                className="text-[12px] font-medium text-red-700 dark:text-red-300"
              >
                {attendanceError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`${submitBtnClass} mt-1`}
            >
              <span>Check attendance</span>
              <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        )}

        {activeTab === 'fine' && (
          <form onSubmit={handleFineSubmit} className="flex flex-col gap-3.5" noValidate>
            <div>
              <h3 className="text-[13px] font-semibold text-[#0f2a20] dark:text-[#f2efe8]">
                Library Late Fine
              </h3>
              <p className="mt-0.5 text-[12px] leading-relaxed text-[#4b6659] dark:text-[#9cb3a6]">
                Check the overdue charge for library items returned late.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="days-overdue" className={labelClass}>
                  Days overdue
                </label>
                <input
                  id="days-overdue"
                  type="number"
                  min="1"
                  step="1"
                  value={daysOverdue}
                  onChange={(e) => {
                    setDaysOverdue(e.target.value);
                    if (fineError) setFineError('');
                  }}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor="item-count" className={labelClass}>
                  Number of items
                </label>
                <input
                  id="item-count"
                  type="number"
                  min="1"
                  step="1"
                  value={itemCount}
                  onChange={(e) => {
                    setItemCount(e.target.value);
                    if (fineError) setFineError('');
                  }}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="item-type" className={labelClass}>
                Item type
              </label>
              <select
                id="item-type"
                value={itemType}
                onChange={(e) => setItemType(e.target.value)}
                className={inputClass}
              >
                {ITEM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="item-title" className={labelClass}>
                Book or item title (optional)
              </label>
              <input
                id="item-title"
                type="text"
                placeholder="e.g. Introduction to Algorithms"
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                className={inputClass}
              />
            </div>

            {fineError && (
              <p
                role="alert"
                className="text-[12px] font-medium text-red-700 dark:text-red-300"
              >
                {fineError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`${submitBtnClass} mt-1`}
            >
              <span>Calculate late fine</span>
              <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>

      {/* Subtle Sidebar Footer */}
      {hasMessages && (
        <div className="shrink-0 border-t border-[#d4dfd7] px-4 py-3 dark:border-[#1e4233]/80">
          <button
            type="button"
            onClick={() => {
              onClearChat();
              onClose();
            }}
            disabled={isLoading}
            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#c8d5cc] bg-transparent px-3 py-1.5 text-[13px] font-medium text-[#355446] transition-colors hover:border-[#b8770f]/50 hover:text-[#0f2a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#1e4233] dark:text-[#9cb3a6] dark:hover:border-[#e0a334]/45 dark:hover:text-[#faf8f2] dark:focus-visible:ring-[#e0a334]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear conversation</span>
          </button>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:flex lg:w-[316px] lg:shrink-0 xl:w-[336px]">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#040b08]/60 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-[min(320px,88vw)] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
