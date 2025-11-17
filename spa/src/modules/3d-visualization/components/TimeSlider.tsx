/**
 * TimeSlider Component
 * Interactive time slider for controlling simulation time in 3D visualization
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useTime, setGlobalTime } from '../contexts/TimeContext';
import './TimeSlider.css';

interface TimeSliderProps {
  className?: string;
  showControls?: boolean;
  showTimeDisplay?: boolean;
}

/**
 * TimeSlider - Interactive time control component
 */
const TimeSlider: React.FC<TimeSliderProps> = ({
  className = '',
  showControls = true,
  showTimeDisplay = true
}) => {
  const { currentTime, setCurrentTime, timeRange, getTimeProgress } = useTime();
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1); // 1x, 2x, 4x, 8x speed
  const [isFastForward, setIsFastForward] = useState(false);
  
  // Use ref to avoid stale closure in interval
  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;
  
  // Format time with seconds always for better feedback
  const formatTimeWithSeconds = useCallback((date: Date) => {
    return date.toLocaleString('pt-PT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }, []);

  // Format current day info
  const formatCurrentDay = useCallback((date: Date) => {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const dayName = date.toLocaleDateString('pt-PT', { weekday: 'long' });
    const dateStr = date.toLocaleDateString('pt-PT');
    
    if (isToday) {
      return `Hoje (${dayName}) - ${dateStr}`;
    }
    
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffTime = dateOnly.getTime() - todayOnly.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return `Amanhã (${dayName}) - ${dateStr}`;
    if (diffDays === -1) return `Ontem (${dayName}) - ${dateStr}`;
    if (diffDays > 1) return `+${diffDays} dias (${dayName}) - ${dateStr}`;
    if (diffDays < -1) return `${diffDays} dias (${dayName}) - ${dateStr}`;
    
    return `${dayName} - ${dateStr}`;
  }, []);
  
  // Convert time to slider value (0-100)
  const timeToSliderValue = useCallback((time: Date): number => {
    const totalRange = timeRange.max.getTime() - timeRange.min.getTime();
    const timeProgress = time.getTime() - timeRange.min.getTime();
    return (timeProgress / totalRange) * 100;
  }, [timeRange]);

  // Convert slider value to time
  const sliderValueToTime = useCallback((value: number): Date => {
    const totalRange = timeRange.max.getTime() - timeRange.min.getTime();
    const timeOffset = (value / 100) * totalRange;
    return new Date(timeRange.min.getTime() + timeOffset);
  }, [timeRange]);

  const handleSliderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = sliderValueToTime(parseFloat(event.target.value));
    setCurrentTime(newTime); // Synchronizes with global via context
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSpeedChange = () => {
    const speeds = [1, 2, 4, 8];
    const currentIndex = speeds.indexOf(playSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setPlaySpeed(nextSpeed);
  };

  const handlePreviousDay = () => {
    const previousDay = new Date(currentTime);
    previousDay.setDate(previousDay.getDate() - 1);
    // Keep the same time of day if possible
    setCurrentTime(previousDay);
  };

  const handleNextDay = () => {
    const nextDay = new Date(currentTime);
    nextDay.setDate(nextDay.getDate() + 1);
    // Keep the same time of day if possible
    setCurrentTime(nextDay);
  };

  const handleReset = () => {
    const now = new Date();
    setCurrentTime(now); // Synchronizes with global via context and updates range
    setIsPlaying(false);
    setIsFastForward(false);
  };

  // Auto-play functionality
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      // Calculate time advance: normal speed (1 second * playSpeed) or fast forward (1 minute * playSpeed)
      const timeMultiplier = isFastForward ? 60 : 1; // 60 seconds = 1 minute for fast forward
      const timeAdvance = 1000 * playSpeed * timeMultiplier; // milliseconds (1 second base)
      const newTime = new Date(currentTimeRef.current.getTime() + timeAdvance);
      
      // No limitations - the range adjusts automatically to the current day
      setCurrentTime(newTime);
    }, 100); // Update every 100ms for smooth animation

    return () => clearInterval(interval);
  }, [isPlaying, playSpeed, isFastForward, setCurrentTime]);

  return (
    <div className={`time-slider-container compact ${className}`}>
      {showTimeDisplay && (
        <div className="time-display-compact">
          <div className="current-day-info" style={{ fontSize: '12px', color: '#cccccc', marginBottom: '4px' }}>
            {formatCurrentDay(currentTime)}
          </div>
          <div className="current-time-compact">
            {formatTimeWithSeconds(currentTime)}
          </div>
          <div className="slider-info" style={{ fontSize: '10px', color: '#999999', marginTop: '2px' }}>
            Slider: 00:00 - 23:59 (dia atual)
          </div>
        </div>
      )}

      <div className="controls-and-slider">
        {showControls && (
          <div className="time-controls-compact">
            {/* Day Navigation */}
            <button 
              onClick={handlePreviousDay}
              className="control-btn day-nav"
              title="Previous day"
            >
              ⏪
            </button>

            {/* Play/Pause */}
            <button 
              onClick={handlePlayPause}
              className={`play-button ${isPlaying ? 'playing' : 'paused'}`}
              title={isPlaying ? 'Pause' : 'Resume'}
            >
              {isPlaying ? '⏸️' : '▶️'}
            </button>

            {/* Speed */}
            <button 
              onClick={handleSpeedChange}
              className="control-btn speed"
              title={`Speed: ${playSpeed}x`}
            >
              {playSpeed}x
            </button>

            {/* Next Day */}
            <button 
              onClick={handleNextDay}
              className="control-btn day-nav"
              title="Next day"
            >
              ⏭️
            </button>

            {/* Reset */}
            <button 
              onClick={handleReset}
              className="control-btn reset"
              title="Reset to current time"
            >
              🔄
            </button>
          </div>
        )}

        {/* Compact Slider */}
        <div className="slider-wrapper-compact">
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={timeToSliderValue(currentTime)}
            onChange={handleSliderChange}
            className="time-slider-compact"
          />
          
          {/* Progress indicator */}
          <div 
            className="slider-progress-compact" 
            style={{ width: `${getTimeProgress() * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default TimeSlider;