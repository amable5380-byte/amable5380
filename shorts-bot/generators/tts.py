"""
Edge-TTS를 사용해 한국어 나레이션 음성을 생성합니다.
Microsoft Azure 기반 무료 TTS — 자연스러운 한국어 지원
"""

import asyncio
import edge_tts
from pathlib import Path
from config import OUTPUT_DIR, TTS_VOICE, TTS_RATE, TTS_VOLUME


async def _generate_audio(text: str, output_path: str) -> float:
    """비동기 TTS 생성 후 음성 길이(초)를 반환합니다."""
    communicate = edge_tts.Communicate(
        text=text,
        voice=TTS_VOICE,
        rate=TTS_RATE,
        volume=TTS_VOLUME,
    )
    await communicate.save(output_path)

    # 생성된 음성 길이 측정
    from moviepy import AudioFileClip
    clip = AudioFileClip(output_path)
    duration = clip.duration
    clip.close()
    return duration


def generate_audio(text: str, scene_index: int, job_id: str) -> tuple[str, float]:
    """
    나레이션 텍스트를 음성 파일로 변환합니다.

    Returns:
        (파일 경로, 음성 길이(초))
    """
    job_dir = Path(OUTPUT_DIR) / job_id / "audio"
    job_dir.mkdir(parents=True, exist_ok=True)
    output_path = str(job_dir / f"scene_{scene_index:02d}.mp3")

    duration = asyncio.run(_generate_audio(text, output_path))
    print(f"[음성] 장면 {scene_index+1} 생성 완료 ({duration:.1f}초) → {output_path}")
    return output_path, duration


def generate_all_audio(scenes: list, job_id: str) -> list[tuple[str, float]]:
    """모든 장면의 음성을 생성하고 (경로, 길이) 리스트를 반환합니다."""
    results = []
    for i, scene in enumerate(scenes):
        path, duration = generate_audio(scene["narration"], i, job_id)
        results.append((path, duration))
    return results
