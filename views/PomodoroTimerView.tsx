import React from 'react';
import PomodoroTimer from '../components/PomodoroTimer';

type Mode = 'work' | 'shortBreak' | 'longBreak';

interface PomodoroTimerViewProps {
  mode: Mode;
  timeRemaining: number;
  isActive: boolean;
  onSelectMode: (mode: Mode) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  showPreAlert: boolean;
}

const PomodoroTimerView: React.FC<PomodoroTimerViewProps> = (props) => {
  return (
    <div>
        <PomodoroTimer {...props} />
    </div>
  );
};

export default PomodoroTimerView;