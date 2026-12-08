import subprocess, sys, pytest
from pathlib import Path
R = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / 'studio')); sys.path.insert(0, str(R / 'tools'))
def test_text_helpers():
    import supertonic_voice as s
    assert s.clean('Hello <breath> world') == 'Hello world'
    assert s.prepare('आओ। चलो॥') == 'आओ. चलो.' and s.prepare('रुको... क्या') == 'रुको... क्या'
    m = s.word_marks('a bb ccc', 44100, 44100, 0, 0); assert len(m) == 3 and m[-1]['end'] == pytest.approx(1.0)
def test_weights_verify():
    import get_supertonic as g
    if not (g.DEST / 'onnx' / 'vocoder.onnx').exists(): pytest.skip('Supertonic weights not installed (run tools/get_supertonic.py)')
    assert g.verify()
