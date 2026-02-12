import numpy as np
import pandas as pd
import io

def preprocess_csv(file):
    """Preprocess CSV file for prediction."""
    try:
        # Read CSV file
        if hasattr(file, 'read'):
            df = pd.read_csv(io.BytesIO(file.read()))
        else:
            df = pd.read_csv(file)
        
        # Extract numeric columns
        arr = df.select_dtypes(include='number').to_numpy()
        
        if arr.size == 0:
            raise ValueError("No numeric data found in CSV")
        
        # Convert to float32
        arr = arr.astype('float32')
        
        # Normalize: z-score normalization
        mean = arr.mean(axis=0)
        std = arr.std(axis=0)
        arr = (arr - mean) / (std + 1e-6)
        
        return arr
    except Exception as e:
        print(f"Preprocessing error: {e}")
        return None
