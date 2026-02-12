import os
import numpy as np

class Predictor:
    def __init__(self):
        self.model = None
        self.loaded = False
        self._try_load()

    def _try_load(self):
        p1 = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'cnn_lstm_model.h5')
        p2 = os.path.join(os.path.dirname(os.path.dirname(__file__)), '..', 'ml_pipeline', 'saved_models', 'cnn_lstm_model.h5')
        for p in [p1, p2]:
            if os.path.isfile(p):
                try:
                    from tensorflow.keras.models import load_model
                    self.model = load_model(p)
                    self.loaded = True
                    break
                except Exception:
                    self.loaded = False

    def predict(self, features):
        if self.loaded and self.model is not None:
            x = features.reshape(1, -1)
            y = self.model.predict(x, verbose=0)
            return float(np.squeeze(y))
        score = float(np.clip(features.mean(), 0, 1))
        return score
