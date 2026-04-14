"""
알뜰건잡 유튜브 숏폼 자동제작봇
사용법: python main.py "내진설계"
"""

import sys
import uuid
import argparse
from datetime import datetime

from config import validate_config
from generators.script import generate_script
from generators.images import generate_all_images
from generators.tts import generate_all_audio
from generators.video import compose_video
from uploader.youtube import upload_video


def run(topic: str, upload: bool = True):
    """
    건축 주제 하나로 숏폼 영상을 완전 자동 생성 및 업로드합니다.

    Args:
        topic: 건축 주제 (예: "내진설계", "용적률", "커튼월")
        upload: True면 YouTube 자동 업로드, False면 영상 파일만 생성
    """
    validate_config()

    job_id = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{topic[:6]}"
    print(f"\n{'='*50}")
    print(f" 알뜰건잡 숏폼 자동제작봇")
    print(f" 주제: {topic}")
    print(f" Job ID: {job_id}")
    print(f"{'='*50}\n")

    # 1단계: 스크립트 생성 (Claude)
    print("▶ 1단계: 스크립트 생성 중...")
    script = generate_script(topic)

    # 2단계: 이미지 생성 (Stability AI) — 병렬 가능하나 API 제한으로 순차 처리
    print("\n▶ 2단계: AI 이미지 생성 중...")
    image_paths = generate_all_images(script["scenes"], job_id)

    # 3단계: 음성 생성 (Edge-TTS)
    print("\n▶ 3단계: AI 음성 생성 중...")
    audio_results = generate_all_audio(script["scenes"], job_id)

    # 4단계: 영상 합성 (FFmpeg)
    print("\n▶ 4단계: 영상 합성 중...")
    video_path = compose_video(script["scenes"], image_paths, audio_results, job_id)

    print(f"\n✅ 영상 생성 완료: {video_path}")

    # 5단계: YouTube 업로드
    if upload:
        print("\n▶ 5단계: YouTube 업로드 중...")
        url = upload_video(
            video_path=video_path,
            title=script["title"],
            description=script["description"],
            tags=script["tags"],
        )
        print(f"\n🎉 완료! YouTube URL: {url}")
        return url
    else:
        print("\n⚠️  업로드 건너뜀 (--no-upload 옵션)")
        print(f"영상 파일 위치: {video_path}")
        return video_path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="알뜰건잡 유튜브 숏폼 자동제작봇")
    parser.add_argument("topic", help="건축 주제 (예: 내진설계, 용적률, 커튼월)")
    parser.add_argument(
        "--no-upload",
        action="store_true",
        help="YouTube 업로드 없이 영상 파일만 생성",
    )
    args = parser.parse_args()

    run(topic=args.topic, upload=not args.no_upload)
