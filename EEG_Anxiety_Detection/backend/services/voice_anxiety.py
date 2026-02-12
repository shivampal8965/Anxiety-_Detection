import io
import numpy as np
try:
    import librosa
    _HAS_LIBROSA = True
except Exception:
    _HAS_LIBROSA = False

def analyze_voice(file_storage):
    """Analyze an uploaded audio file (wav/mpeg) and return a simple anxiety score (0-1).

    This is a lightweight heuristic using MFCC variance; replace with a trained model for production.
    """
    if not _HAS_LIBROSA:
        return {'anxiety_score': 0.0, 'reason': 'librosa_not_installed'}

    # read raw bytes and use librosa to load
    data = file_storage.read()
    try:
        import soundfile as sf
        y, sr = sf.read(io.BytesIO(data))
        if y.ndim > 1:
            y = y.mean(axis=1)
    except Exception:
        # fallback to librosa loader
        y, sr = librosa.load(io.BytesIO(data), sr=None)

    # compute MFCCs and use variance as a proxy for arousal/anxiety
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    mfcc_var = float(np.mean(np.var(mfcc, axis=1)))

    # heuristic normalization: assume typical var in [5, 150]
    score = (mfcc_var - 5.0) / (150.0 - 5.0)
    score = float(max(0.0, min(1.0, score)))

    return {'mfcc_var': mfcc_var, 'anxiety_score': score}
