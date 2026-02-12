import numpy as np
from scipy import signal

def bandpass(arr, low=1.0, high=50.0, fs=256.0):
    """Apply bandpass filter to EEG data."""
    try:
        if arr is None or len(arr) == 0:
            return arr
        
        # Design Butterworth bandpass filter
        nyquist = fs / 2.0
        low_norm = low / nyquist
        high_norm = high / nyquist
        
        # Ensure normalized frequencies are within valid range
        low_norm = np.clip(low_norm, 0.001, 0.999)
        high_norm = np.clip(high_norm, 0.001, 0.999)
        
        if low_norm >= high_norm:
            return arr
        
        b, a = signal.butter(4, [low_norm, high_norm], btype='band')
        
        # Apply filter to each column if 2D array
        if arr.ndim == 1:
            filtered = signal.filtfilt(b, a, arr)
        else:
            filtered = np.apply_along_axis(lambda x: signal.filtfilt(b, a, x), 0, arr)
        
        return filtered
    except Exception as e:
        print(f"Bandpass filter error: {e}")
        return arr
