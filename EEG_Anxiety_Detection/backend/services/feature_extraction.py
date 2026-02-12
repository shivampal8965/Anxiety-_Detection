import numpy as np

def extract_features(arr):
    """Extract statistical features from preprocessed data."""
    try:
        if arr is None or arr.size == 0:
            raise ValueError("Input array is empty")
        
        # Handle 1D array
        if arr.ndim == 1:
            arr = arr.reshape(-1, 1)
        
        # Calculate statistics along time axis (axis 0)
        mean = arr.mean(axis=0)
        std = arr.std(axis=0)
        maxv = arr.max(axis=0)
        minv = arr.min(axis=0)
        
        # Additional features
        median = np.median(arr, axis=0)
        q75 = np.percentile(arr, 75, axis=0)
        q25 = np.percentile(arr, 25, axis=0)
        
        # Concatenate all features
        features = np.concatenate([mean, std, maxv, minv, median, q75, q25])
        
        return features.astype('float32')
    except Exception as e:
        print(f"Feature extraction error: {e}")
        return np.array([])
