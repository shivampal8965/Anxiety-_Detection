from PIL import Image
import numpy as np
import io
try:
    from deepface import DeepFace
    _HAS_DEEPFACE = True
except Exception:
    _HAS_DEEPFACE = False


def analyze_face(file_storage):
    """Analyze an uploaded image and return an anxiety score (0-1) and emotion breakdown.

    file_storage: werkzeug FileStorage or a file-like object
    """
    img = Image.open(file_storage).convert('RGB')
    arr = np.array(img)

    emotions = {}
    if _HAS_DEEPFACE:
        try:
            res = DeepFace.analyze(arr, actions=['emotion'], enforce_detection=False)
            emotions = res.get('emotion', {}) or {}
        except Exception:
            emotions = {}

    # normalize expected keys
    keys = ['angry', 'disgust', 'fear', 'happy', 'sad', 'surprise', 'neutral']
    scores = {k: float(emotions.get(k, 0.0)) for k in keys}

    # Heuristic anxiety score: give weight to fear/sad/angry and some neutral
    anxiety = (scores['fear'] + scores['sad'] + 0.2 * scores['angry'] + 0.3 * scores['neutral']) / 100.0
    anxiety = float(min(max(anxiety, 0.0), 1.0))

    return {'scores': scores, 'anxiety_score': anxiety, 'used_deepface': _HAS_DEEPFACE}
