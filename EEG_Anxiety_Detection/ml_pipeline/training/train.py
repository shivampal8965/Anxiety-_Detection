import numpy as np
import os
from model import build_model

def train(X_train, y_train, X_val, y_val, epochs=50, batch_size=32, model_path='cnn_lstm_model.h5'):
    """Train the CNN-LSTM model on EEG data."""
    try:
        if X_train is None or y_train is None:
            raise ValueError("Training data cannot be None")
        
        # Ensure proper shape
        if X_train.ndim == 2:
            X_train = X_train.reshape(X_train.shape[0], X_train.shape[1], 1)
        if X_val is not None and X_val.ndim == 2:
            X_val = X_val.reshape(X_val.shape[0], X_val.shape[1], 1)
        
        input_shape = (X_train.shape[1], X_train.shape[2])
        model = build_model(input_shape)
        
        validation_data = None
        if X_val is not None and y_val is not None:
            validation_data = (X_val, y_val)
        
        history = model.fit(
            X_train, y_train,
            validation_data=validation_data,
            epochs=epochs,
            batch_size=batch_size,
            verbose=1
        )
        
        # Save model
        os.makedirs(os.path.dirname(model_path) if os.path.dirname(model_path) else '.', exist_ok=True)
        model.save(model_path)
        print(f"Model saved to {model_path}")
        
        return model, history
    except Exception as e:
        print(f"Training error: {e}")
        return None, None
