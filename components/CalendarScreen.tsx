import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import Header from './Header';

interface CalendarScreenProps {
  onSelectDate: (date: Date) => void;
  onBack: () => void;
}

const CalendarScreen: React.FC<CalendarScreenProps> = ({ onSelectDate, onBack }) => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());

  const firstDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), [currentDate]);
  const daysInMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(), [currentDate]);
  const diaryDates = useMemo(() => new Set(Object.keys(user?.diaries || {})), [user?.diaries]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const renderDays = () => {
    const days = [];
    const startingDay = firstDayOfMonth.getDay();

    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const dateString = `${dayDate.getFullYear()}-${String(dayDate.getMonth() + 1).padStart(2, '0')}-${String(dayDate.getDate()).padStart(2, '0')}`;
      const hasDiary = diaryDates.has(dateString);
      const isToday = dayDate.getTime() === today.getTime();
      
      const dayClasses = `
        relative w-10 h-10 flex items-center justify-center rounded-full cursor-pointer transition-colors
        ${isToday ? 'font-bold bg-sky-200 text-teal-800' : 'text-slate-700'}
        hover:bg-sky-200
      `;

      days.push(
        <div key={i} className="flex justify-center items-center">
          <button onClick={() => onSelectDate(dayDate)} className={dayClasses}>
            {i}
            {hasDiary && <div className="absolute bottom-1.5 w-1.5 h-1.5 bg-teal-500 rounded-full"></div>}
          </button>
        </div>
      );
    }
    return days;
  };

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const formattedDate = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
  }).format(currentDate);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg space-y-4">
      <Header title="日付を選ぶ" onBack={onBack} />
      
      <div className="flex justify-center items-center space-x-4">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-sky-100 text-slate-600">
          <ChevronLeftIcon />
        </button>
        <div className="text-lg font-bold text-slate-800 w-32 text-center">{formattedDate}</div>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-sky-100 text-slate-600">
          <ChevronRightIcon />
        </button>
      </div>
      <div className="text-center">
        <button onClick={() => setCurrentDate(new Date())} className="text-sm font-semibold text-teal-600 hover:text-teal-800 px-4 py-1 rounded-full hover:bg-sky-100 transition-colors">
          今日
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-2 text-center text-sm text-slate-500 font-medium">
        <div>日</div><div>月</div><div>火</div><div>水</div><div>木</div><div>金</div><div>土</div>
      </div>
      <div className="grid grid-cols-7 gap-y-2 text-center">
        {renderDays()}
      </div>
    </div>
  );
};

export default CalendarScreen;