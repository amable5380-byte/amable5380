"""
환경변수 및 설정값을 로드합니다.
실행 전 반드시 .env 파일을 설정하세요.
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ── API Keys ──────────────────────────────────────────
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
STABILITY_API_KEY = os.getenv("STABILITY_API_KEY", "")

# ── YouTube 인증 파일 경로 ──────────────────────────────
YOUTUBE_CREDENTIALS_PATH = os.getenv("YOUTUBE_CREDENTIALS_PATH", "credentials.json")
YOUTUBE_TOKEN_PATH = os.getenv("YOUTUBE_TOKEN_PATH", "token.pickle")

# ── 영상 설정 ──────────────────────────────────────────
VIDEO_WIDTH = 1080
VIDEO_HEIGHT = 1920
SCENE_COUNT = 8          # 장면 수 (8장면 × 평균 5초 = 40초)
SCENE_DURATION = 5       # 장면당 기본 길이 (초) — TTS 길이로 자동 조정됨

# ── TTS 설정 ──────────────────────────────────────────
TTS_VOICE = "ko-KR-HyunsuMultilingualNeural"  # 자연스러운 남성 한국어 음성
TTS_RATE = "+10%"          # 말하기 속도 (숏폼은 약간 빠르게)
TTS_VOLUME = "+0%"

# ── 경로 설정 ──────────────────────────────────────────
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "output")
FONT_PATH = "/usr/share/fonts/truetype/nanum/NanumSquareB.ttf"


def validate_config():
    """필수 설정값이 있는지 확인합니다."""
    errors = []
    if not ANTHROPIC_API_KEY:
        errors.append("ANTHROPIC_API_KEY가 설정되지 않았습니다.")
    if not STABILITY_API_KEY:
        errors.append("STABILITY_API_KEY가 설정되지 않았습니다.")
    if not os.path.exists(YOUTUBE_CREDENTIALS_PATH):
        errors.append(f"YouTube credentials 파일을 찾을 수 없습니다: {YOUTUBE_CREDENTIALS_PATH}")
    if errors:
        raise EnvironmentError("\n".join(errors))
